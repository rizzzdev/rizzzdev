import { prisma, type PostCategory } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	PostCategoryPort,
	PostCategoryRecord,
	CreatePostCategoryInput,
	UpdatePostCategoryInput
} from '$lib/modules/post-category';

function toPostCategoryRecord(entity: PostCategory): PostCategoryRecord {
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

export class PrismaPostCategoryAdapter implements PostCategoryPort {
	async listActive(): Promise<PostCategoryRecord[]> {
		const postCategoryEntities = await prisma.postCategory.findMany({
			where: {
				deletedAt: null
			},
			orderBy: { sortOrder: 'asc' }
		});

		return postCategoryEntities.map(toPostCategoryRecord);
	}

	async findById(postCategoryId: string): Promise<PostCategoryRecord | null> {
		const foundCategory = await prisma.postCategory.findFirst({
			where: {
				id: postCategoryId,
				deletedAt: null
			}
		});

		if (!foundCategory) {
			return null;
		}

		return toPostCategoryRecord(foundCategory);
	}

	async create(
		categoryInput: CreatePostCategoryInput,
		actorId: string
	): Promise<PostCategoryRecord> {
		const createdCategory = await prisma.postCategory.create({
			data: {
				slug: categoryInput.slug,
				name: categoryInput.name,
				sortOrder: categoryInput.sortOrder ?? 0,
				createdBy: actorId
			}
		});

		return toPostCategoryRecord(createdCategory);
	}

	async update(
		postCategoryId: string,
		categoryInput: UpdatePostCategoryInput,
		actorId: string
	): Promise<PostCategoryRecord> {
		const updatedCategory = await prisma.postCategory.update({
			where: { id: postCategoryId },
			data: {
				...(categoryInput.slug !== undefined ? { slug: categoryInput.slug } : {}),
				...(categoryInput.name !== undefined ? { name: categoryInput.name } : {}),
				...(categoryInput.sortOrder !== undefined ? { sortOrder: categoryInput.sortOrder } : {}),
				updatedBy: actorId
			}
		});

		return toPostCategoryRecord(updatedCategory);
	}

	async softDelete(postCategoryId: string, actorId: string): Promise<void> {
		await prisma.postCategory.update({
			where: { id: postCategoryId },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});
	}

	async softDeleteMany(postCategoryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		if (postCategoryIds.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetRecords = await prisma.postCategory.findMany({
			where: { id: { in: postCategoryIds }, deletedAt: null },
			select: { id: true, name: true, slug: true }
		});
		if (targetRecords.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetIds = targetRecords.map((item) => item.id);
		const updateResult = await prisma.postCategory.updateMany({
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
