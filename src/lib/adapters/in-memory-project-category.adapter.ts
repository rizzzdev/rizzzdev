import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	ProjectCategoryPort,
	ProjectCategoryRecord,
	CreateProjectCategoryInput,
	UpdateProjectCategoryInput
} from '$lib/modules/project-category';

export class InMemoryProjectCategoryAdapter implements ProjectCategoryPort {
	private records: ProjectCategoryRecord[] = [
		{
			id: 'proj-cat-01',
			slug: 'fullstack',
			name: 'Fullstack App',
			sortOrder: 1,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'proj-cat-02',
			slug: 'frontend',
			name: 'Frontend & UI',
			sortOrder: 2,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'proj-cat-03',
			slug: 'architecture',
			name: 'Architecture & Cloud',
			sortOrder: 3,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		}
	];

	async listActive(): Promise<ProjectCategoryRecord[]> {
		return this.records
			.filter((recordItem) => recordItem.deletedAt === null)
			.sort((firstRecord, secondRecord) => firstRecord.sortOrder - secondRecord.sortOrder);
	}

	async findById(projectCategoryId: string): Promise<ProjectCategoryRecord | null> {
		const foundItem = this.records.find(
			(recordItem) => recordItem.id === projectCategoryId && recordItem.deletedAt === null
		);
		return foundItem ?? null;
	}

	async create(input: CreateProjectCategoryInput, actorId: string): Promise<ProjectCategoryRecord> {
		const generatedId = `proj-cat-${Date.now()}`;
		const createdRecord: ProjectCategoryRecord = {
			id: generatedId,
			slug: input.slug,
			name: input.name,
			sortOrder: input.sortOrder ?? this.records.length + 1,
			createdAt: new Date(),
			updatedAt: new Date(),
			deletedAt: null,
			createdBy: actorId,
			updatedBy: null,
			deletedBy: null
		};

		this.records.push(createdRecord);
		return createdRecord;
	}

	async update(
		projectCategoryId: string,
		input: UpdateProjectCategoryInput,
		actorId: string
	): Promise<ProjectCategoryRecord> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === projectCategoryId && recordItem.deletedAt === null
		);
		if (targetIndex === -1) {
			throw new Error(`Kategori project dengan ID ${projectCategoryId} tidak ditemukan.`);
		}

		const existingRecord = this.records[targetIndex];
		const updatedRecord: ProjectCategoryRecord = {
			...existingRecord,
			slug: input.slug ?? existingRecord.slug,
			name: input.name ?? existingRecord.name,
			sortOrder: input.sortOrder !== undefined ? input.sortOrder : existingRecord.sortOrder,
			updatedAt: new Date(),
			updatedBy: actorId
		};

		this.records[targetIndex] = updatedRecord;
		return updatedRecord;
	}

	async softDelete(projectCategoryId: string, actorId: string): Promise<void> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === projectCategoryId && recordItem.deletedAt === null
		);
		if (targetIndex !== -1) {
			this.records[targetIndex] = {
				...this.records[targetIndex],
				deletedAt: new Date(),
				deletedBy: actorId
			};
		}
	}

	async softDeleteMany(projectCategoryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		const idSet = new Set(projectCategoryIds);
		const now = new Date();
		const deletedItems: BulkDeleteResult['deletedItems'] = [];
		this.records = this.records.map((recordItem) => {
			if (recordItem.deletedAt === null && idSet.has(recordItem.id)) {
				deletedItems.push({
					id: recordItem.id,
					label: recordItem.name,
					slug: recordItem.slug
				});
				return { ...recordItem, deletedAt: now, deletedBy: actorId };
			}
			return recordItem;
		});
		return { deletedCount: deletedItems.length, deletedItems };
	}
}
