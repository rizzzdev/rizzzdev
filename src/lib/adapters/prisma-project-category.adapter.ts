import { prisma, type ProjectCategory } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	ProjectCategoryPort,
	ProjectCategoryRecord,
	CreateProjectCategoryInput,
	UpdateProjectCategoryInput
} from '$lib/modules/project-category';

function toProjectCategoryRecord(entity: ProjectCategory): ProjectCategoryRecord {
	return {
		id: entity.id,
		slug: entity.slug,
		name: entity.name,
		sortOrder: entity.sortOrder,
		createdAt: entity.createdAt,
		updatedAt: entity.updatedAt,
		deletedAt: entity.deletedAt,
		createdBy: entity.createdBy,
		updatedBy: entity.updatedBy,
		deletedBy: entity.deletedBy
	};
}

export class PrismaProjectCategoryAdapter implements ProjectCategoryPort {
	async listActive(): Promise<ProjectCategoryRecord[]> {
		const projectCategoryEntities = await prisma.projectCategory.findMany({
			where: {
				deletedAt: null
			},
			orderBy: { sortOrder: 'asc' }
		});

		return projectCategoryEntities.map(toProjectCategoryRecord);
	}

	async findById(projectCategoryId: string): Promise<ProjectCategoryRecord | null> {
		const foundCategory = await prisma.projectCategory.findFirst({
			where: {
				id: projectCategoryId,
				deletedAt: null
			}
		});

		if (!foundCategory) {
			return null;
		}

		return toProjectCategoryRecord(foundCategory);
	}

	async create(
		categoryInput: CreateProjectCategoryInput,
		actorId: string
	): Promise<ProjectCategoryRecord> {
		const createdCategory = await prisma.projectCategory.create({
			data: {
				slug: categoryInput.slug,
				name: categoryInput.name,
				sortOrder: categoryInput.sortOrder ?? 0,
				createdBy: actorId
			}
		});

		return toProjectCategoryRecord(createdCategory);
	}

	async update(
		projectCategoryId: string,
		categoryInput: UpdateProjectCategoryInput,
		actorId: string
	): Promise<ProjectCategoryRecord> {
		const updatedCategory = await prisma.projectCategory.update({
			where: { id: projectCategoryId },
			data: {
				...(categoryInput.slug !== undefined ? { slug: categoryInput.slug } : {}),
				...(categoryInput.name !== undefined ? { name: categoryInput.name } : {}),
				...(categoryInput.sortOrder !== undefined ? { sortOrder: categoryInput.sortOrder } : {}),
				updatedBy: actorId
			}
		});

		return toProjectCategoryRecord(updatedCategory);
	}

	async softDelete(projectCategoryId: string, actorId: string): Promise<void> {
		await prisma.projectCategory.update({
			where: { id: projectCategoryId },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});
	}

	async softDeleteMany(projectCategoryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		if (projectCategoryIds.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetRecords = await prisma.projectCategory.findMany({
			where: { id: { in: projectCategoryIds }, deletedAt: null },
			select: { id: true, name: true, slug: true }
		});
		if (targetRecords.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetIds = targetRecords.map((item) => item.id);
		const updateResult = await prisma.projectCategory.updateMany({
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
				label: item.name,
				slug: item.slug
			}))
		};
	}
}
