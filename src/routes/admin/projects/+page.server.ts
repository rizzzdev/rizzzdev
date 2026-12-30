import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Lang } from '$lib/db';
import {
	projectService,
	auditLogService,
	projectCategoryService,
	techStackService
} from '$lib/container';
import {
	createProjectSchema,
	importProjectDocument,
	importProjectDocumentSchema,
	parseValueLabelPairsFromForm
} from '$lib/modules/projects';
import { parseGalleryFromFormData } from '$lib/modules/shared';

export const load: PageServerLoad = async ({ url }) => {
	const targetLanguageParam = url.searchParams.get('lang') as Lang | null;
	const categoryParam = url.searchParams.get('category') ?? undefined;

	const allProjects = await projectService.listActiveProjects();
	const activeProjects = await projectService.listActiveProjects(
		targetLanguageParam ?? undefined,
		categoryParam
	);
	const activeCategories = await projectCategoryService.listActive();
	const activeTechStacks = await techStackService.listActive();

	const languageCounts = {
		total: allProjects.length,
		en: allProjects.filter((projectItem) => projectItem.lang === 'EN').length,
		id: allProjects.filter((projectItem) => projectItem.lang === 'ID').length
	};

	const selectedCounts = {
		en: allProjects.filter((projectItem) => projectItem.lang === 'EN' && projectItem.selected)
			.length,
		id: allProjects.filter((projectItem) => projectItem.lang === 'ID' && projectItem.selected)
			.length
	};

	const categoryCounts: Record<string, number> = {
		all: allProjects.length
	};
	for (const categoryItem of activeCategories) {
		categoryCounts[categoryItem.slug] = allProjects.filter(
			(projectItem) => projectItem.category === categoryItem.slug
		).length;
	}

	return {
		projects: activeProjects,
		categories: activeCategories,
		techStacks: activeTechStacks,
		currentLanguage: targetLanguageParam ?? 'ALL',
		currentCategory: categoryParam ?? 'ALL',
		languageCounts,
		selectedCounts,
		categoryCounts
	};
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const formData = await request.formData();

		const solutionEntries = formData.getAll('solution');
		const rawSolution = solutionEntries
			.flatMap((entry) => entry.toString().split('\n'))
			.map((line) => line.trim())
			.filter((line) => line.length > 0);

		const rawFeatures = parseValueLabelPairsFromForm(formData, 'features');
		const rawKpis = parseValueLabelPairsFromForm(formData, 'kpis');

		const rawStack = formData
			.getAll('stack')
			.map((item) => item.toString())
			.filter((item) => item.length > 0);
		const rawGallery = parseGalleryFromFormData(formData);

		const rawInput = {
			lang: formData.get('lang')?.toString() ?? 'EN',
			slug: formData.get('slug')?.toString() ?? '',
			title: formData.get('title')?.toString() ?? '',
			category: formData.get('category')?.toString() ?? '',
			year: formData.get('year')?.toString() ?? `${new Date().getFullYear()}`,
			summary: formData.get('summary')?.toString() ?? '',
			problem: formData.get('problem')?.toString() ?? '',
			demoUrl: formData.get('demoUrl')?.toString() ?? '',
			githubUrl: formData.get('githubUrl')?.toString() ?? '',
			thumbnailUrl: formData.get('thumbnailUrl')?.toString() ?? '',
			gallery: rawGallery,
			selected: formData.get('selected') === 'true',
			sortOrder: formData.get('sortOrder')?.toString() ?? '0',
			stack: rawStack,
			solution: rawSolution,
			features: rawFeatures,
			kpis: rawKpis
		};

		const validationResult = createProjectSchema.safeParse(rawInput);
		if (!validationResult.success) {
			const firstErrorMessage =
				validationResult.error.issues[0]?.message ?? 'Validasi form proyek gagal.';
			return fail(400, { errorMessage: firstErrorMessage });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
			const primaryLanguage = validationResult.data.lang;
			const alternateLanguage = primaryLanguage === 'EN' ? 'ID' : 'EN';

			// 1. Buat proyek dalam bahasa utama yang dipilih
			const createdProject = await projectService.createProject(
				{
					lang: primaryLanguage,
					slug: validationResult.data.slug,
					title: validationResult.data.title,
					category: validationResult.data.category,
					year: validationResult.data.year,
					summary: validationResult.data.summary,
					problem: validationResult.data.problem,
					demoUrl: validationResult.data.demoUrl,
					githubUrl: validationResult.data.githubUrl,
					thumbnailUrl: validationResult.data.thumbnailUrl,
					gallery: validationResult.data.gallery,
					selected: validationResult.data.selected,
					sortOrder: validationResult.data.sortOrder,
					stack: validationResult.data.stack,
					solution: validationResult.data.solution,
					features: validationResult.data.features,
					kpis: validationResult.data.kpis
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'CREATE',
				entityType: 'PROJECT',
				entityId: createdProject.id,
				lang: createdProject.lang,
				actorId,
				payload: { title: createdProject.title, slug: createdProject.slug }
			});

			// 2. Buat otomatis draf proyek dalam bahasa kedua (bilingual synchronous)
			const alternateTitle =
				alternateLanguage === 'ID'
					? `[ID] ${validationResult.data.title}`
					: `[EN] ${validationResult.data.title}`;
			const alternateProject = await projectService.createProject(
				{
					lang: alternateLanguage,
					slug: validationResult.data.slug,
					title: alternateTitle,
					category: validationResult.data.category,
					year: validationResult.data.year,
					summary: validationResult.data.summary,
					problem: validationResult.data.problem,
					demoUrl: validationResult.data.demoUrl,
					githubUrl: validationResult.data.githubUrl,
					thumbnailUrl: validationResult.data.thumbnailUrl,
					gallery: validationResult.data.gallery,
					selected: validationResult.data.selected,
					sortOrder: validationResult.data.sortOrder,
					stack: validationResult.data.stack,
					solution: validationResult.data.solution,
					features: validationResult.data.features,
					kpis: validationResult.data.kpis
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'CREATE',
				entityType: 'PROJECT',
				entityId: alternateProject.id,
				lang: alternateProject.lang,
				actorId,
				payload: {
					title: alternateProject.title,
					slug: alternateProject.slug,
					isAlternateDraft: true
				}
			});

			const autoSelectedCreated =
				!validationResult.data.selected && (createdProject.selected || alternateProject.selected);
			return {
				successMessage: autoSelectedCreated
					? 'Proyek portofolio berhasil dibuat dalam 2 bahasa (EN & ID) dan otomatis ditandai sebagai Selected Project karena belum ada proyek pilihan pada bahasa terkait.'
					: 'Proyek portofolio berhasil dibuat dalam 2 bahasa sekaligus (EN & ID) untuk kemudahan penerjemahan.'
			};
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menambahkan proyek.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	update: async ({ request, locals }) => {
		const formData = await request.formData();
		const projectId = formData.get('projectId')?.toString();
		if (!projectId) {
			return fail(400, { errorMessage: 'ID Proyek tidak valid.' });
		}

		const title = formData.get('title')?.toString() ?? '';
		const slug = formData.get('slug')?.toString() ?? '';
		const category = formData.get('category')?.toString() ?? '';
		const year = formData.get('year')?.toString() ?? `${new Date().getFullYear()}`;
		const summary = formData.get('summary')?.toString() ?? '';
		const problem = formData.get('problem')?.toString() ?? '';
		const demoUrl = formData.get('demoUrl')?.toString() ?? '';
		const githubUrl = formData.get('githubUrl')?.toString() ?? '';
		const thumbnailUrl = formData.get('thumbnailUrl')?.toString() ?? '';
		const selected = formData.get('selected') === 'true';
		const sortOrder = Number(formData.get('sortOrder')?.toString() ?? '0');

		const solutionEntries = formData.getAll('solution');
		const rawSolution = solutionEntries
			.flatMap((entry) => entry.toString().split('\n'))
			.map((line) => line.trim())
			.filter((line) => line.length > 0);

		const rawFeatures = parseValueLabelPairsFromForm(formData, 'features');
		const rawKpis = parseValueLabelPairsFromForm(formData, 'kpis');

		const rawStack = formData
			.getAll('stack')
			.map((item) => item.toString())
			.filter((item) => item.length > 0);
		const rawGallery = parseGalleryFromFormData(formData);

		if (!title.trim() || !slug.trim()) {
			return fail(400, { errorMessage: 'Judul dan slug proyek wajib diisi.' });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
			const updatedProject = await projectService.updateProject(
				projectId,
				{
					title: title.trim(),
					slug: slug.trim(),
					category,
					year,
					summary: summary.trim(),
					problem: problem.trim(),
					demoUrl: demoUrl.trim(),
					githubUrl: githubUrl.trim(),
					thumbnailUrl: thumbnailUrl.trim(),
					gallery: rawGallery,
					selected,
					sortOrder,
					stack: rawStack,
					solution: rawSolution,
					features: rawFeatures,
					kpis: rawKpis
				},
				actorId
			);

			await auditLogService.recordLog({
				action: 'UPDATE',
				entityType: 'PROJECT',
				entityId: projectId,
				lang: updatedProject.lang,
				actorId,
				payload: { title: updatedProject.title, slug: updatedProject.slug }
			});

			return { successMessage: `Proyek "${updatedProject.title}" berhasil diperbarui.` };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal memperbarui proyek.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	importJson: async ({ request, locals }) => {
		const formData = await request.formData();
		const rawJsonText = formData.get('documentJson')?.toString().trim() ?? '';
		if (!rawJsonText) {
			return fail(400, { errorMessage: 'Dokumen JSON tidak boleh kosong.' });
		}

		let parsedJson: unknown;
		try {
			parsedJson = JSON.parse(rawJsonText);
		} catch {
			return fail(400, {
				errorMessage: 'Format JSON tidak valid. Periksa tanda kurung atau koma.'
			});
		}

		const validationResult = importProjectDocumentSchema.safeParse(parsedJson);
		if (!validationResult.success) {
			const issue = validationResult.error.issues[0];
			const pathLabel = issue?.path.length ? `${issue.path.join('.')}: ` : '';
			return fail(400, {
				errorMessage: `Validasi dokumen JSON gagal (${pathLabel}${issue?.message ?? 'format tidak sesuai'}).`
			});
		}

		const conflictMode = formData.get('conflictMode')?.toString() === 'upsert' ? 'upsert' : 'fail';
		const preserveMedia = formData.get('preserveMedia') === 'true';
		const autoRegisterMasterData = formData.get('autoRegisterMasterData') === 'true';

		try {
			const result = await importProjectDocument(
				{
					projectService,
					techStackService,
					projectCategoryService,
					auditLogService
				},
				validationResult.data,
				{
					conflictMode,
					preserveMedia,
					autoRegisterMasterData,
					actorId: locals.adminSession?.username ?? 'admin'
				}
			);

			const extras: string[] = [];
			if (result.registeredStacks.length > 0) {
				extras.push(`${result.registeredStacks.length} tech stack baru didaftarkan`);
			}
			if (result.registeredCategory) {
				extras.push(`kategori "${result.registeredCategory}" didaftarkan`);
			}
			const extraInfo = extras.length > 0 ? ` (${extras.join(', ')})` : '';

			return {
				successMessage: `Dokumen JSON "/${result.en.slug}" berhasil diterapkan untuk EN & ID${extraInfo}.`
			};
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal mengimpor dokumen JSON.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	toggleSelected: async ({ request, locals }) => {
		const formData = await request.formData();
		const projectId = formData.get('projectId')?.toString();
		if (!projectId) {
			return fail(400, { errorMessage: 'ID Proyek tidak valid.' });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
			const updatedProject = await projectService.toggleSelected(projectId, actorId);

			await auditLogService.recordLog({
				action: 'UPDATE',
				entityType: 'PROJECT',
				entityId: projectId,
				lang: updatedProject.lang,
				actorId,
				payload: {
					title: updatedProject.title,
					slug: updatedProject.slug,
					selected: updatedProject.selected
				}
			});

			return {
				successMessage: `Status Selected Project untuk proyek ${updatedProject.title} berhasil diperbarui.`
			};
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal mengubah status proyek.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const projectId = formData.get('projectId')?.toString();
		if (!projectId) {
			return fail(400, { errorMessage: 'ID Proyek tidak valid.' });
		}

		try {
			const actorId = locals.adminSession?.username ?? 'admin';
			await projectService.deleteProject(projectId, actorId);

			await auditLogService.recordLog({
				action: 'DELETE',
				entityType: 'PROJECT',
				entityId: projectId,
				actorId,
				payload: { projectId }
			});

			return { successMessage: 'Proyek berhasil dihapus.' };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus proyek.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	}
};
