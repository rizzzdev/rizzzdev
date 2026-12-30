import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Lang } from '$lib/db';
import { serviceService, auditLogService, techStackService } from '$lib/container';
import { createServiceSchema } from '$lib/modules/services';
import { parseGalleryFromFormData } from '$lib/modules/shared';

export const load: PageServerLoad = async ({ url }) => {
	const targetLanguageParam = url.searchParams.get('lang') as Lang | null;
	const allServices = await serviceService.listActiveServices();
	const activeServices = targetLanguageParam
		? allServices.filter((serviceItem) => serviceItem.lang === targetLanguageParam)
		: allServices;
	const activeTechStacks = await techStackService.listActive();

	const languageCounts = {
		total: allServices.length,
		en: allServices.filter((serviceItem) => serviceItem.lang === 'EN').length,
		id: allServices.filter((serviceItem) => serviceItem.lang === 'ID').length
	};

	return {
		services: activeServices,
		techStacks: activeTechStacks,
		currentLanguage: targetLanguageParam ?? 'ALL',
		languageCounts
	};
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const formData = await request.formData();

		const deliverablesEntries = formData.getAll('deliverables');
		const rawDeliverables = deliverablesEntries
			.flatMap((entry) => entry.toString().split('\n'))
			.map((line) => line.trim())
			.filter((line) => line.length > 0);

		const featuresEntries = formData.getAll('features');
		const rawFeatures = featuresEntries
			.flatMap((entry) => entry.toString().split('\n'))
			.map((line) => line.trim())
			.filter((line) => line.length > 0)
			.map((featureItem) => ({ value: '', label: featureItem }));

		const rawStack = formData.getAll('stack').map((item) => item.toString()).filter((item) => item.length > 0);
		const rawGallery = parseGalleryFromFormData(formData);

		const rawInput = {
			lang: formData.get('lang')?.toString() ?? 'EN',
			slug: formData.get('slug')?.toString() ?? '',
			title: formData.get('title')?.toString() ?? '',
			num: formData.get('num')?.toString() ?? '',
			sortOrder: formData.get('sortOrder')?.toString() ?? '0',
			tagline: formData.get('tagline')?.toString() ?? '',
			blurb: formData.get('blurb')?.toString() ?? '',
			thumbnailUrl: formData.get('thumbnailUrl')?.toString() ?? '',
			gallery: rawGallery,
			stack: rawStack,
			deliverables: rawDeliverables,
			features: rawFeatures
		};

		const validationResult = createServiceSchema.safeParse(rawInput);
		if (!validationResult.success) {
			const firstErrorMessage = validationResult.error.issues[0]?.message ?? 'Validasi form gagal.';
			return fail(400, { errorMessage: firstErrorMessage });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
			const primaryLanguage = validationResult.data.lang;
			const alternateLanguage = primaryLanguage === 'EN' ? 'ID' : 'EN';

			// 1. Buat layanan dalam bahasa utama yang dipilih
			const createdService = await serviceService.createService(
				{
					lang: primaryLanguage,
					slug: validationResult.data.slug,
					title: validationResult.data.title,
					num: validationResult.data.num,
					sortOrder: validationResult.data.sortOrder,
					tagline: validationResult.data.tagline,
					blurb: validationResult.data.blurb,
					thumbnailUrl: validationResult.data.thumbnailUrl,
					gallery: validationResult.data.gallery,
					stack: validationResult.data.stack,
					deliverables: validationResult.data.deliverables,
					features: validationResult.data.features
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'CREATE',
				entityType: 'SERVICE',
				entityId: createdService.id,
				lang: createdService.lang,
				actorId,
				payload: { title: createdService.title, slug: createdService.slug }
			});

			// 2. Buat otomatis draf layanan dalam bahasa kedua (bilingual synchronous)
			const alternateTitle =
				alternateLanguage === 'ID'
					? `[ID] ${validationResult.data.title}`
					: `[EN] ${validationResult.data.title}`;
			const alternateService = await serviceService.createService(
				{
					lang: alternateLanguage,
					slug: validationResult.data.slug,
					title: alternateTitle,
					num: validationResult.data.num,
					sortOrder: validationResult.data.sortOrder,
					tagline: validationResult.data.tagline,
					blurb: validationResult.data.blurb,
					thumbnailUrl: validationResult.data.thumbnailUrl,
					gallery: validationResult.data.gallery,
					stack: validationResult.data.stack,
					deliverables: validationResult.data.deliverables,
					features: validationResult.data.features
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'CREATE',
				entityType: 'SERVICE',
				entityId: alternateService.id,
				lang: alternateService.lang,
				actorId,
				payload: { title: alternateService.title, slug: alternateService.slug, isAlternateDraft: true }
			});

			return {
				successMessage:
					'Layanan berhasil dibuat dalam 2 bahasa sekaligus (EN & ID) untuk kemudahan penerjemahan.'
			};
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menambahkan layanan.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	update: async ({ request, locals }) => {
		const formData = await request.formData();
		const serviceId = formData.get('serviceId')?.toString();
		if (!serviceId) {
			return fail(400, { errorMessage: 'ID Layanan tidak valid.' });
		}

		const title = formData.get('title')?.toString() ?? '';
		const slug = formData.get('slug')?.toString() ?? '';
		const num = formData.get('num')?.toString() ?? '';
		const sortOrder = Number(formData.get('sortOrder')?.toString() ?? '0');
		const tagline = formData.get('tagline')?.toString() ?? '';
		const blurb = formData.get('blurb')?.toString() ?? '';
		const thumbnailUrl = formData.get('thumbnailUrl')?.toString() ?? '';

		const deliverablesEntries = formData.getAll('deliverables');
		const rawDeliverables = deliverablesEntries
			.flatMap((entry) => entry.toString().split('\n'))
			.map((line) => line.trim())
			.filter((line) => line.length > 0);

		const featuresEntries = formData.getAll('features');
		const rawFeatures = featuresEntries
			.flatMap((entry) => entry.toString().split('\n'))
			.map((line) => line.trim())
			.filter((line) => line.length > 0)
			.map((featureItem) => ({ value: '', label: featureItem }));

		const rawStack = formData.getAll('stack').map((item) => item.toString()).filter((item) => item.length > 0);
		const rawGallery = parseGalleryFromFormData(formData);

		if (!title.trim() || !slug.trim()) {
			return fail(400, { errorMessage: 'Judul dan slug layanan wajib diisi.' });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
			const updatedService = await serviceService.updateService(
				serviceId,
				{
					title: title.trim(),
					slug: slug.trim(),
					num: num.trim(),
					sortOrder,
					tagline: tagline.trim(),
					blurb: blurb.trim(),
					thumbnailUrl: thumbnailUrl.trim(),
					gallery: rawGallery,
					stack: rawStack,
					deliverables: rawDeliverables,
					features: rawFeatures
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'UPDATE',
				entityType: 'SERVICE',
				entityId: serviceId,
				lang: updatedService.lang,
				actorId,
				payload: { title: updatedService.title, slug: updatedService.slug }
			});

			return { successMessage: `Layanan "${updatedService.title}" berhasil diperbarui.` };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal memperbarui layanan.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const serviceId = formData.get('serviceId')?.toString();
		if (!serviceId) {
			return fail(400, { errorMessage: 'ID Layanan tidak valid.' });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
			await serviceService.deleteService(serviceId, actorId);

			await auditLogService.recordLog({
				action: 'DELETE',
				entityType: 'SERVICE',
				entityId: serviceId,
				actorId,
				payload: { serviceId }
			});

			return { successMessage: 'Layanan berhasil dihapus.' };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus layanan.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	}
};
