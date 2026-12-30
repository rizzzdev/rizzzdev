import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Lang, PostStatus } from '$lib/db';
import { postService, auditLogService, postCategoryService } from '$lib/container';
import { createPostSchema, updatePostSchema, extractPostFormInput } from '$lib/modules/posts';

export const load: PageServerLoad = async ({ url }) => {
	const targetLanguageParam = url.searchParams.get('lang') as Lang | null;
	const categoryParam = url.searchParams.get('category') ?? undefined;
	const statusParamRaw = url.searchParams.get('status');
	const statusFilter: PostStatus | undefined =
		statusParamRaw === 'DRAFT' || statusParamRaw === 'PUBLISHED' ? statusParamRaw : undefined;

	const allPosts = await postService.listActivePosts();
	const activePosts = await postService.listActivePosts(
		targetLanguageParam ?? undefined,
		categoryParam,
		statusFilter
	);
	const activeCategories = await postCategoryService.listActive();

	const languageCounts = {
		total: allPosts.length,
		en: allPosts.filter((postItem) => postItem.lang === 'EN').length,
		id: allPosts.filter((postItem) => postItem.lang === 'ID').length
	};

	const statusCounts = {
		all: allPosts.length,
		published: allPosts.filter((postItem) => postItem.status === 'PUBLISHED').length,
		draft: allPosts.filter((postItem) => postItem.status === 'DRAFT').length
	};

	const categoryCounts: Record<string, number> = {
		all: allPosts.length
	};
	for (const categoryItem of activeCategories) {
		categoryCounts[categoryItem.slug] = allPosts.filter(
			(postItem) => postItem.category === categoryItem.slug
		).length;
	}

	const relatedPostOptions = allPosts.map((postItem) => ({
		value: postItem.slug,
		label: `${postItem.title} (${postItem.lang})`,
		lang: postItem.lang,
		badge: postItem.lang
	}));

	return {
		posts: activePosts,
		categories: activeCategories,
		relatedPostOptions,
		currentLanguage: targetLanguageParam ?? 'ALL',
		currentCategory: categoryParam ?? 'ALL',
		currentStatus: statusFilter ?? 'ALL',
		languageCounts,
		statusCounts,
		categoryCounts
	};
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const formData = await request.formData();
		const rawInput = extractPostFormInput(formData);

		const validationResult = createPostSchema.safeParse(rawInput);
		if (!validationResult.success) {
			const firstErrorMessage =
				validationResult.error.issues[0]?.message ?? 'Validasi form artikel gagal.';
			return fail(400, { errorMessage: firstErrorMessage });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
			const primaryLanguage = validationResult.data.lang;
			const alternateLanguage = primaryLanguage === 'EN' ? 'ID' : 'EN';

			const basePayload = {
				slug: validationResult.data.slug,
				category: validationResult.data.category,
				date: validationResult.data.date,
				excerpt: validationResult.data.excerpt,
				thumbnailUrl: validationResult.data.thumbnailUrl,
				sortOrder: validationResult.data.sortOrder,
				body: validationResult.data.body,
				faq: validationResult.data.faq,
				related: validationResult.data.related
			};

			// 1. Buat artikel dalam bahasa utama sesuai status yang dipilih admin
			const createdPost = await postService.createPost(
				{
					...basePayload,
					lang: primaryLanguage,
					status: validationResult.data.status,
					title: validationResult.data.title
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'CREATE',
				entityType: 'POST',
				entityId: createdPost.id,
				lang: createdPost.lang,
				actorId,
				payload: {
					title: createdPost.title,
					slug: createdPost.slug,
					status: createdPost.status
				}
			});

			// 2. Buat otomatis draf terjemahan dalam bahasa kedua sebagai DRAFT agar tidak bocor ke publik
			const alternateTitle =
				alternateLanguage === 'ID'
					? `[ID] ${validationResult.data.title}`
					: `[EN] ${validationResult.data.title}`;
			const alternatePost = await postService.createPost(
				{
					...basePayload,
					lang: alternateLanguage,
					status: 'DRAFT',
					title: alternateTitle
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'CREATE',
				entityType: 'POST',
				entityId: alternatePost.id,
				lang: alternatePost.lang,
				actorId,
				payload: {
					title: alternatePost.title,
					slug: alternatePost.slug,
					status: alternatePost.status,
					isAlternateDraft: true
				}
			});

			return {
				successMessage:
					'Artikel blog berhasil dibuat. Draf bahasa kedua otomatis disimpan sebagai DRAFT hingga siap diterbitkan.'
			};
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menambahkan artikel.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	update: async ({ request, locals }) => {
		const formData = await request.formData();
		const postId = formData.get('postId')?.toString();
		if (!postId) {
			return fail(400, { errorMessage: 'ID Artikel tidak valid.' });
		}

		const { lang: _ignoredLang, ...rawUpdateInput } = extractPostFormInput(formData);
		const validationResult = updatePostSchema.safeParse(rawUpdateInput);
		if (!validationResult.success) {
			const firstErrorMessage =
				validationResult.error.issues[0]?.message ?? 'Validasi pembaruan artikel gagal.';
			return fail(400, { errorMessage: firstErrorMessage });
		}

		if (!validationResult.data.title || !validationResult.data.slug) {
			return fail(400, { errorMessage: 'Judul dan slug artikel wajib diisi.' });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
			const updatedPost = await postService.updatePost(
				postId,
				{
					title: validationResult.data.title,
					slug: validationResult.data.slug,
					category: validationResult.data.category,
					date: validationResult.data.date,
					excerpt: validationResult.data.excerpt,
					thumbnailUrl: validationResult.data.thumbnailUrl,
					sortOrder: validationResult.data.sortOrder,
					status: validationResult.data.status,
					body: validationResult.data.body,
					faq: validationResult.data.faq,
					related: validationResult.data.related
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'UPDATE',
				entityType: 'POST',
				entityId: postId,
				lang: updatedPost.lang,
				actorId,
				payload: {
					title: updatedPost.title,
					slug: updatedPost.slug,
					status: updatedPost.status
				}
			});

			return { successMessage: `Artikel "${updatedPost.title}" berhasil diperbarui.` };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal memperbarui artikel.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	toggleStatus: async ({ request, locals }) => {
		const formData = await request.formData();
		const postId = formData.get('postId')?.toString();
		if (!postId) {
			return fail(400, { errorMessage: 'ID Artikel tidak valid.' });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
			const updatedPost = await postService.togglePostStatus(postId, actorId);

			await auditLogService.recordLog({
				action: 'UPDATE',
				entityType: 'POST',
				entityId: postId,
				lang: updatedPost.lang,
				actorId,
				payload: { title: updatedPost.title, status: updatedPost.status }
			});

			return {
				successMessage:
					updatedPost.status === 'PUBLISHED'
						? `Artikel "${updatedPost.title}" sekarang PUBLISHED.`
						: `Artikel "${updatedPost.title}" dipindahkan ke DRAFT.`
			};
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal mengubah status artikel.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const postId = formData.get('postId')?.toString();
		if (!postId) {
			return fail(400, { errorMessage: 'ID Artikel tidak valid.' });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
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
