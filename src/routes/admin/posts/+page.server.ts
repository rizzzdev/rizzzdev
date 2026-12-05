import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Lang } from '$lib/db';
import { postService, auditLogService, postCategoryService } from '$lib/container';
import { createPostSchema } from '$lib/modules/posts';

export const load: PageServerLoad = async ({ url }) => {
	const targetLanguageParam = url.searchParams.get('lang') as Lang | null;
	const categoryParam = url.searchParams.get('category') ?? undefined;

	const allPosts = await postService.listActivePosts();
	const activePosts = await postService.listActivePosts(
		targetLanguageParam ?? undefined,
		categoryParam
	);
	const activeCategories = await postCategoryService.listActive();

	const languageCounts = {
		total: allPosts.length,
		en: allPosts.filter((postItem) => postItem.lang === 'EN').length,
		id: allPosts.filter((postItem) => postItem.lang === 'ID').length
	};

	const categoryCounts: Record<string, number> = {
		all: allPosts.length
	};
	for (const categoryItem of activeCategories) {
		categoryCounts[categoryItem.slug] = allPosts.filter(
			(postItem) => postItem.category === categoryItem.slug
		).length;
	}

	return {
		posts: activePosts,
		categories: activeCategories,
		currentLanguage: targetLanguageParam ?? 'ALL',
		currentCategory: categoryParam ?? 'ALL',
		languageCounts,
		categoryCounts
	};
};

export const actions: Actions = {
	create: async ({ request }) => {
		const formData = await request.formData();

		const rawBodyText = formData.get('body')?.toString() ?? '';
		const rawBody = rawBodyText
			.split('\n\n')
			.map((paragraph) => paragraph.trim())
			.filter((paragraph) => paragraph.length > 0);

		const rawInput = {
			lang: formData.get('lang')?.toString() ?? 'EN',
			slug: formData.get('slug')?.toString() ?? '',
			title: formData.get('title')?.toString() ?? '',
			category: formData.get('category')?.toString() ?? '',
			date: formData.get('date')?.toString() ?? new Date().toISOString().split('T')[0],
			excerpt: formData.get('excerpt')?.toString() ?? '',
			thumbnailUrl: formData.get('thumbnailUrl')?.toString() ?? '',
			sortOrder: formData.get('sortOrder')?.toString() ?? '0',
			body: rawBody
		};

		const validationResult = createPostSchema.safeParse(rawInput);
		if (!validationResult.success) {
			const firstErrorMessage =
				validationResult.error.issues[0]?.message ?? 'Validasi form artikel gagal.';
			return fail(400, { errorMessage: firstErrorMessage });
		}

		try {
			const actorId = 'admin';
			const primaryLanguage = validationResult.data.lang;
			const alternateLanguage = primaryLanguage === 'EN' ? 'ID' : 'EN';

			// 1. Buat artikel dalam bahasa utama yang dipilih
			const createdPost = await postService.createPost(
				{
					lang: primaryLanguage,
					slug: validationResult.data.slug,
					title: validationResult.data.title,
					category: validationResult.data.category,
					date: validationResult.data.date,
					excerpt: validationResult.data.excerpt,
					thumbnailUrl: validationResult.data.thumbnailUrl,
					sortOrder: validationResult.data.sortOrder,
					body: validationResult.data.body
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'CREATE',
				entityType: 'POST',
				entityId: createdPost.id,
				lang: createdPost.lang,
				actorId,
				payload: { title: createdPost.title, slug: createdPost.slug }
			});

			// 2. Buat otomatis draf artikel dalam bahasa kedua (bilingual synchronous)
			const alternateTitle =
				alternateLanguage === 'ID'
					? `[ID] ${validationResult.data.title}`
					: `[EN] ${validationResult.data.title}`;
			const alternatePost = await postService.createPost(
				{
					lang: alternateLanguage,
					slug: validationResult.data.slug,
					title: alternateTitle,
					category: validationResult.data.category,
					date: validationResult.data.date,
					excerpt: validationResult.data.excerpt,
					thumbnailUrl: validationResult.data.thumbnailUrl,
					sortOrder: validationResult.data.sortOrder,
					body: validationResult.data.body
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'CREATE',
				entityType: 'POST',
				entityId: alternatePost.id,
				lang: alternatePost.lang,
				actorId,
				payload: { title: alternatePost.title, slug: alternatePost.slug, isAlternateDraft: true }
			});

			return {
				successMessage:
					'Artikel blog berhasil dibuat dalam 2 bahasa sekaligus (EN & ID) untuk kemudahan penerjemahan.'
			};
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menambahkan artikel.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	update: async ({ request }) => {
		const formData = await request.formData();
		const postId = formData.get('postId')?.toString();
		if (!postId) {
			return fail(400, { errorMessage: 'ID Artikel tidak valid.' });
		}

		const title = formData.get('title')?.toString() ?? '';
		const slug = formData.get('slug')?.toString() ?? '';
		const category = formData.get('category')?.toString() ?? '';
		const date = formData.get('date')?.toString() ?? new Date().toISOString().split('T')[0];
		const excerpt = formData.get('excerpt')?.toString() ?? '';
		const thumbnailUrl = formData.get('thumbnailUrl')?.toString() ?? '';
		const sortOrder = Number(formData.get('sortOrder')?.toString() ?? '0');

		const rawBodyText = formData.get('body')?.toString() ?? '';
		const rawBody = rawBodyText
			.split('\n\n')
			.map((paragraph) => paragraph.trim())
			.filter((paragraph) => paragraph.length > 0);

		if (!title.trim() || !slug.trim()) {
			return fail(400, { errorMessage: 'Judul dan slug artikel wajib diisi.' });
		}

		try {
			const actorId = 'admin';
			const updatedPost = await postService.updatePost(
				postId,
				{
					title: title.trim(),
					slug: slug.trim(),
					category,
					date,
					excerpt: excerpt.trim(),
					thumbnailUrl: thumbnailUrl.trim(),
					sortOrder,
					body: rawBody
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'UPDATE',
				entityType: 'POST',
				entityId: postId,
				lang: updatedPost.lang,
				actorId,
				payload: { title: updatedPost.title, slug: updatedPost.slug }
			});

			return { successMessage: `Artikel "${updatedPost.title}" berhasil diperbarui.` };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal memperbarui artikel.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	delete: async ({ request }) => {
		const formData = await request.formData();
		const postId = formData.get('postId')?.toString();
		if (!postId) {
			return fail(400, { errorMessage: 'ID Artikel tidak valid.' });
		}

		try {
			const actorId = 'admin';
			await postService.deletePost(postId, actorId);

			await auditLogService.recordLog({
				action: 'DELETE',
				entityType: 'POST',
				entityId: postId,
				actorId,
				payload: { postId }
			});

			return { successMessage: 'Artikel berhasil dihapus.' };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus artikel.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	}
};
