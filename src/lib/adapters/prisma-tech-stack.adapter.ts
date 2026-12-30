import { prisma, type TechStack } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	TechStackPort,
	TechStackRecord,
	CreateTechStackInput,
	UpdateTechStackInput
} from '$lib/modules/tech-stack';

function toTechStackRecord(entity: TechStack): TechStackRecord {
	return {
		id: entity.id,
		slug: entity.slug,
		name: entity.name,
		role: entity.role,
		sortOrder: entity.sortOrder,
		createdAt: entity.createdAt,
		updatedAt: entity.updatedAt,
		deletedAt: entity.deletedAt,
		createdBy: entity.createdBy,
		updatedBy: entity.updatedBy,
		deletedBy: entity.deletedBy
	};
}

export class PrismaTechStackAdapter implements TechStackPort {
	async listActive(): Promise<TechStackRecord[]> {
		const techStackEntities = await prisma.techStack.findMany({
			where: {
				deletedAt: null
			},
			orderBy: { sortOrder: 'asc' }
		});

		return techStackEntities.map(toTechStackRecord);
	}

	async findById(techStackId: string): Promise<TechStackRecord | null> {
		const foundTechStack = await prisma.techStack.findFirst({
			where: {
				id: techStackId,
				deletedAt: null
			}
		});

		if (!foundTechStack) {
			return null;
		}

		return toTechStackRecord(foundTechStack);
	}

	async create(techStackInput: CreateTechStackInput, actorId: string): Promise<TechStackRecord> {
		const createdTechStack = await prisma.techStack.create({
			data: {
				slug: techStackInput.slug,
				name: techStackInput.name,
				role: techStackInput.role ?? '',
				sortOrder: techStackInput.sortOrder ?? 0,
				createdBy: actorId
			}
		});

		return toTechStackRecord(createdTechStack);
	}

	async update(
		techStackId: string,
		techStackInput: UpdateTechStackInput,
		actorId: string
	): Promise<TechStackRecord> {
		const updatedTechStack = await prisma.techStack.update({
			where: { id: techStackId },
			data: {
				...(techStackInput.slug !== undefined ? { slug: techStackInput.slug } : {}),
				...(techStackInput.name !== undefined ? { name: techStackInput.name } : {}),
				...(techStackInput.role !== undefined ? { role: techStackInput.role } : {}),
				...(techStackInput.sortOrder !== undefined ? { sortOrder: techStackInput.sortOrder } : {}),
				updatedBy: actorId
			}
		});

		return toTechStackRecord(updatedTechStack);
	}

	async softDelete(techStackId: string, actorId: string): Promise<void> {
		await prisma.techStack.update({
			where: { id: techStackId },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});
	}

	async softDeleteMany(techStackIds: string[], actorId: string): Promise<BulkDeleteResult> {
		if (techStackIds.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetRecords = await prisma.techStack.findMany({
			where: { id: { in: techStackIds }, deletedAt: null },
			select: { id: true, name: true, slug: true }
		});
		if (targetRecords.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetIds = targetRecords.map((item) => item.id);
		const updateResult = await prisma.techStack.updateMany({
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
