import { prisma, type Lang, type Project, type Prisma } from '$lib/db';
import type { ValueLabelPair } from '$lib/data';
import {
	toGalleryMediaArray,
	toInputJsonGallery,
	type BulkDeleteResult
} from '$lib/modules/shared';
import type {
	ProjectPort,
	ProjectRecord,
	CreateProjectInput,
	UpdateProjectInput
} from '$lib/modules/projects';

function toStringArray(jsonValue: unknown): string[] {
	if (Array.isArray(jsonValue)) {
		return jsonValue.filter((item): item is string => typeof item === 'string');
	}
	return [];
}

function toValueLabelPairArray(jsonValue: unknown): ValueLabelPair[] {
	if (Array.isArray(jsonValue)) {
		return jsonValue
			.map((item) => {
				if (typeof item === 'object' && item !== null) {
					const record = item as Record<string, unknown>;
					return {
						value: typeof record.value === 'string' ? record.value : String(record.value ?? ''),
						label: typeof record.label === 'string' ? record.label : String(record.label ?? '')
					};
				}
				if (typeof item === 'string') {
					return { value: '', label: item };
				}
				return null;
			})
			.filter((item): item is ValueLabelPair => item !== null);
	}
	return [];
}

function toInputJsonPairs(pairs?: ValueLabelPair[]): Prisma.InputJsonValue {
	if (!pairs) {
		return [];
	}
	return pairs.map((pairItem) => ({
		value: pairItem.value,
		label: pairItem.label
	}));
}

function toProjectRecord(entity: Project): ProjectRecord {
	return {
		id: entity.id,
		lang: entity.lang,
		slug: entity.slug,
		sortOrder: entity.sortOrder,
		category: entity.category,
		year: entity.year,
		title: entity.title,
		summary: entity.summary,
		problem: entity.problem,
		solution: toStringArray(entity.solution),
		kpis: toValueLabelPairArray(entity.kpis),
		features: toValueLabelPairArray(entity.features),
		stack: toStringArray(entity.stack),
		demoUrl: entity.demoUrl,
		githubUrl: entity.githubUrl,
		related: toStringArray(entity.related),
		thumbnailUrl: entity.thumbnailUrl,
		gallery: toGalleryMediaArray(entity.gallery),
		selected: entity.selected,
		createdAt: entity.createdAt,
		updatedAt: entity.updatedAt,
		deletedAt: entity.deletedAt,
		createdBy: entity.createdBy,
		updatedBy: entity.updatedBy,
		deletedBy: entity.deletedBy
	};
}

export class PrismaProjectAdapter implements ProjectPort {
	async listActive(targetLanguage?: Lang, categorySlug?: string): Promise<ProjectRecord[]> {
		const whereClause = {
			deletedAt: null,
			...(targetLanguage ? { lang: targetLanguage } : {}),
			...(categorySlug ? { category: categorySlug } : {})
		};

		const projectEntities = await prisma.project.findMany({
			where: whereClause,
			orderBy: { sortOrder: 'asc' }
		});

		return projectEntities.map(toProjectRecord);
	}

	async listSelected(targetLanguage?: Lang): Promise<ProjectRecord[]> {
		const whereClause = {
			selected: true,
			deletedAt: null,
			...(targetLanguage ? { lang: targetLanguage } : {})
		};

		const projectEntities = await prisma.project.findMany({
			where: whereClause,
			orderBy: { sortOrder: 'asc' }
		});

		return projectEntities.map(toProjectRecord);
	}

	async findById(projectId: string): Promise<ProjectRecord | null> {
		const foundProject = await prisma.project.findFirst({
			where: {
				id: projectId,
				deletedAt: null
			}
		});

		if (!foundProject) {
			return null;
		}

		return toProjectRecord(foundProject);
	}

	async findBySlug(slug: string, targetLanguage: Lang): Promise<ProjectRecord | null> {
		const foundProject = await prisma.project.findFirst({
			where: {
				slug,
				lang: targetLanguage,
				deletedAt: null
			}
		});

		if (!foundProject) {
			return null;
		}

		return toProjectRecord(foundProject);
	}

	async create(projectInput: CreateProjectInput, actorId: string): Promise<ProjectRecord> {
		const createdProject = await prisma.project.create({
			data: {
				lang: projectInput.lang,
				slug: projectInput.slug,
				sortOrder: projectInput.sortOrder ?? 0,
				category: projectInput.category ?? '',
				year: projectInput.year ?? '',
				title: projectInput.title ?? '',
				summary: projectInput.summary ?? '',
				problem: projectInput.problem ?? '',
				solution: projectInput.solution ?? [],
				kpis: toInputJsonPairs(projectInput.kpis),
				features: toInputJsonPairs(projectInput.features),
				stack: projectInput.stack ?? [],
				demoUrl: projectInput.demoUrl ?? '',
				githubUrl: projectInput.githubUrl ?? '',
				related: projectInput.related ?? [],
				thumbnailUrl: projectInput.thumbnailUrl ?? '',
				gallery: toInputJsonGallery(projectInput.gallery),
				selected: projectInput.selected ?? false,
				createdBy: actorId
			}
		});

		return toProjectRecord(createdProject);
	}

	async update(
		projectId: string,
		projectInput: UpdateProjectInput,
		actorId: string
	): Promise<ProjectRecord> {
		const updatedProject = await prisma.project.update({
			where: { id: projectId },
			data: {
				...(projectInput.lang !== undefined ? { lang: projectInput.lang } : {}),
				...(projectInput.slug !== undefined ? { slug: projectInput.slug } : {}),
				...(projectInput.sortOrder !== undefined ? { sortOrder: projectInput.sortOrder } : {}),
				...(projectInput.category !== undefined ? { category: projectInput.category } : {}),
				...(projectInput.year !== undefined ? { year: projectInput.year } : {}),
				...(projectInput.title !== undefined ? { title: projectInput.title } : {}),
				...(projectInput.summary !== undefined ? { summary: projectInput.summary } : {}),
				...(projectInput.problem !== undefined ? { problem: projectInput.problem } : {}),
				...(projectInput.solution !== undefined ? { solution: projectInput.solution } : {}),
				...(projectInput.kpis !== undefined ? { kpis: toInputJsonPairs(projectInput.kpis) } : {}),
				...(projectInput.features !== undefined
					? { features: toInputJsonPairs(projectInput.features) }
					: {}),
				...(projectInput.stack !== undefined ? { stack: projectInput.stack } : {}),
				...(projectInput.demoUrl !== undefined ? { demoUrl: projectInput.demoUrl } : {}),
				...(projectInput.githubUrl !== undefined ? { githubUrl: projectInput.githubUrl } : {}),
				...(projectInput.related !== undefined ? { related: projectInput.related } : {}),
				...(projectInput.thumbnailUrl !== undefined
					? { thumbnailUrl: projectInput.thumbnailUrl }
					: {}),
				...(projectInput.gallery !== undefined
					? { gallery: toInputJsonGallery(projectInput.gallery) }
					: {}),
				...(projectInput.selected !== undefined ? { selected: projectInput.selected } : {}),
				updatedBy: actorId
			}
		});

		return toProjectRecord(updatedProject);
	}

	async toggleSelected(projectId: string, actorId: string): Promise<ProjectRecord> {
		const currentProject = await prisma.project.findFirst({
			where: { id: projectId, deletedAt: null }
		});

		if (!currentProject) {
			throw new Error('Project tidak ditemukan');
		}

		const updatedProject = await prisma.project.update({
			where: { id: projectId },
			data: {
				selected: !currentProject.selected,
				updatedBy: actorId
			}
		});

		return toProjectRecord(updatedProject);
	}

	async softDelete(projectId: string, actorId: string): Promise<void> {
		await prisma.project.update({
			where: { id: projectId },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});
	}

	async softDeleteMany(projectIds: string[], actorId: string): Promise<BulkDeleteResult> {
		if (projectIds.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetRecords = await prisma.project.findMany({
			where: { id: { in: projectIds }, deletedAt: null },
			select: { id: true, title: true, slug: true, lang: true }
		});
		if (targetRecords.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetIds = targetRecords.map((item) => item.id);
		const updateResult = await prisma.project.updateMany({
			where: { id: { in: targetIds }, deletedAt: null },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});

		return {
			deletedCount: updateResult.count,
			deletedItems: targetRecords.map((item) => ({
				id: item.id,
				label: item.title,
				slug: item.slug,
				lang: item.lang
			}))
		};
	}
}
