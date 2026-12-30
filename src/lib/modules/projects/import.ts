import type { ValueLabelPair } from '$lib/data';
import type { AuditLogService } from '$lib/modules/audit-logs';
import type { ProjectCategoryService } from '$lib/modules/project-category';
import type { TechStackService } from '$lib/modules/tech-stack';
import type { ProjectService } from './service';
import type { ProjectRecord } from './types';
import type { ImportProjectDocument } from './validator';

export interface ImportProjectDependencies {
	projectService: ProjectService;
	techStackService: TechStackService;
	projectCategoryService: ProjectCategoryService;
	auditLogService: AuditLogService;
}

export interface ImportProjectOptions {
	conflictMode: 'fail' | 'upsert';
	preserveMedia: boolean;
	autoRegisterMasterData: boolean;
	actorId: string;
}

export interface ImportProjectResult {
	en: ProjectRecord;
	id: ProjectRecord;
	registeredStacks: string[];
	registeredCategory: string | null;
}

/** Ubah slug kebab-case menjadi nama tampil rapi bila metadata master tidak tersedia. */
export function humanizeSlug(slug: string): string {
	return slug
		.split('-')
		.filter(Boolean)
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(' ');
}

/**
 * Parse pasangan `{ value, label }` dari FormData — mendukung input JSON terstruktur
 * (`{fieldName}_json`) dari `ValueLabelListInput` maupun fallback teks per baris.
 */
export function parseValueLabelPairsFromForm(
	formData: FormData,
	fieldName: string
): ValueLabelPair[] {
	const jsonPayload = formData.get(`${fieldName}_json`)?.toString();
	if (jsonPayload) {
		try {
			const parsed = JSON.parse(jsonPayload);
			if (Array.isArray(parsed)) {
				return parsed
					.filter(
						(item): item is Record<string, unknown> =>
							typeof item === 'object' &&
							item !== null &&
							(String(item.value ?? '').trim().length > 0 ||
								String(item.label ?? '').trim().length > 0)
					)
					.map((item) => ({
						value: String(item.value ?? '').trim(),
						label: String(item.label ?? '').trim()
					}));
			}
		} catch {
			return [];
		}
	}

	return formData
		.getAll(fieldName)
		.flatMap((entry) => entry.toString().split('\n'))
		.map((line) => line.trim())
		.filter((line) => line.length > 0)
		.map((label) => ({ value: '', label }));
}

async function ensureMissingMasterData(
	deps: ImportProjectDependencies,
	document: ImportProjectDocument,
	actorId: string
): Promise<{ registeredStacks: string[]; registeredCategory: string | null }> {
	const [existingStacks, existingCategories] = await Promise.all([
		deps.techStackService.listActive(),
		deps.projectCategoryService.listActive()
	]);

	const stackSlugs = new Set(existingStacks.map((item) => item.slug));
	const categorySlugs = new Set(existingCategories.map((item) => item.slug));
	const suggestedBySlug = new Map(document.suggestedStacks.map((item) => [item.slug, item]));

	const registeredStacks: string[] = [];
	let nextStackOrder = existingStacks.reduce((max, item) => Math.max(max, item.sortOrder), 0) + 1;

	for (const stackSlug of document.stack) {
		if (stackSlugs.has(stackSlug)) continue;
		const suggested = suggestedBySlug.get(stackSlug);
		await deps.techStackService.createTechStack(
			{
				slug: stackSlug,
				name: suggested?.name || humanizeSlug(stackSlug),
				role: suggested?.role || 'Tool',
				sortOrder: nextStackOrder++
			},
			actorId
		);
		stackSlugs.add(stackSlug);
		registeredStacks.push(stackSlug);
	}

	let registeredCategory: string | null = null;
	if (document.category && !categorySlugs.has(document.category)) {
		const nextCategoryOrder =
			existingCategories.reduce((max, item) => Math.max(max, item.sortOrder), 0) + 1;
		await deps.projectCategoryService.createProjectCategory(
			{
				slug: document.category,
				name: humanizeSlug(document.category),
				sortOrder: nextCategoryOrder
			},
			actorId
		);
		registeredCategory = document.category;
	}

	return { registeredStacks, registeredCategory };
}

/**
 * Terapkan satu dokumen JSON proyek dwibahasa (EN & ID) ke penyimpanan CMS,
 * dengan dukungan upsert aman terhadap media dan auto-register master data.
 */
export async function importProjectDocument(
	deps: ImportProjectDependencies,
	document: ImportProjectDocument,
	options: ImportProjectOptions
): Promise<ImportProjectResult> {
	const [existingEn, existingId] = await Promise.all([
		deps.projectService.findProjectBySlug(document.slug, 'EN'),
		deps.projectService.findProjectBySlug(document.slug, 'ID')
	]);

	if (options.conflictMode === 'fail' && (existingEn || existingId)) {
		throw new Error(
			`Proyek dengan slug "${document.slug}" sudah terdaftar. Pilih mode "Perbarui (Upsert)" untuk menimpa kontennya.`
		);
	}

	if (options.conflictMode === 'upsert' && !document.selected) {
		const failingLanguages: Array<'EN' | 'ID'> = [];
		for (const [targetLang, existing] of [
			['EN', existingEn],
			['ID', existingId]
		] as const) {
			if (!existing?.selected) continue;
			const activeInLang = await deps.projectService.listActiveProjects(targetLang);
			const remainingSelected = activeInLang.filter(
				(projectItem) => projectItem.id !== existing.id && projectItem.selected
			).length;
			if (remainingSelected === 0) {
				failingLanguages.push(targetLang);
			}
		}
		if (failingLanguages.length > 0) {
			throw new Error(
				`Minimal harus ada 1 Selected Project untuk bahasa ${failingLanguages.join(' & ')}.`
			);
		}
	}

	const { registeredStacks, registeredCategory } = options.autoRegisterMasterData
		? await ensureMissingMasterData(deps, document, options.actorId)
		: { registeredStacks: [], registeredCategory: null };

	const savedRecords: Partial<Record<'EN' | 'ID', ProjectRecord>> = {};

	for (const targetLang of ['EN', 'ID'] as const) {
		const localized = targetLang === 'EN' ? document.en : document.id;
		const existing = targetLang === 'EN' ? existingEn : existingId;

		const localizedGallery =
			localized.gallery && localized.gallery.length > 0 ? localized.gallery : null;
		const resolvedThumbnailUrl =
			existing && options.preserveMedia && !document.thumbnailUrl
				? existing.thumbnailUrl
				: document.thumbnailUrl;
		const resolvedGallery = localizedGallery
			? localizedGallery
			: existing && options.preserveMedia && document.gallery.length === 0
				? existing.gallery
				: document.gallery;

		const sharedPayload = {
			slug: document.slug,
			sortOrder: document.sortOrder,
			category: document.category,
			year: document.year,
			title: localized.title,
			summary: localized.summary,
			problem: localized.problem,
			solution: localized.solution,
			features: localized.features,
			kpis: localized.kpis,
			stack: document.stack,
			demoUrl: document.demoUrl,
			githubUrl: document.githubUrl,
			related: document.related,
			thumbnailUrl: resolvedThumbnailUrl,
			gallery: resolvedGallery,
			selected: document.selected
		};

		if (existing) {
			const updated = await deps.projectService.updateProject(
				existing.id,
				sharedPayload,
				options.actorId
			);
			savedRecords[targetLang] = updated;
			await deps.auditLogService.recordLog({
				action: 'UPDATE',
				entityType: 'PROJECT',
				entityId: existing.id,
				lang: targetLang,
				actorId: options.actorId,
				payload: {
					title: updated.title,
					slug: updated.slug,
					importedFromJson: true,
					registeredStacks,
					registeredCategory
				}
			});
		} else {
			const created = await deps.projectService.createProject(
				{ lang: targetLang, ...sharedPayload },
				options.actorId
			);
			savedRecords[targetLang] = created;
			await deps.auditLogService.recordLog({
				action: 'CREATE',
				entityType: 'PROJECT',
				entityId: created.id,
				lang: targetLang,
				actorId: options.actorId,
				payload: {
					title: created.title,
					slug: created.slug,
					importedFromJson: true,
					registeredStacks,
					registeredCategory
				}
			});
		}
	}

	return {
		en: savedRecords.EN as ProjectRecord,
		id: savedRecords.ID as ProjectRecord,
		registeredStacks,
		registeredCategory
	};
}
