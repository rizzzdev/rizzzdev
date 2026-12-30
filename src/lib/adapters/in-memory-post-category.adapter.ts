import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	PostCategoryPort,
	PostCategoryRecord,
	CreatePostCategoryInput,
	UpdatePostCategoryInput
} from '$lib/modules/post-category';

export class InMemoryPostCategoryAdapter implements PostCategoryPort {
	private records: PostCategoryRecord[] = [
		{
			id: 'post-cat-01',
			slug: 'performance',
			name: 'Performance',
			sortOrder: 1,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'post-cat-02',
			slug: 'architecture',
			name: 'Architecture',
			sortOrder: 2,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'post-cat-03',
			slug: 'frontend',
			name: 'Frontend',
			sortOrder: 3,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		}
	];

	async listActive(): Promise<PostCategoryRecord[]> {
		return this.records
			.filter((recordItem) => recordItem.deletedAt === null)
			.sort((firstRecord, secondRecord) => firstRecord.sortOrder - secondRecord.sortOrder);
	}

	async findById(postCategoryId: string): Promise<PostCategoryRecord | null> {
		const foundItem = this.records.find(
			(recordItem) => recordItem.id === postCategoryId && recordItem.deletedAt === null
		);
		return foundItem ?? null;
	}

	async create(input: CreatePostCategoryInput, actorId: string): Promise<PostCategoryRecord> {
		const generatedId = `post-cat-${Date.now()}`;
		const createdRecord: PostCategoryRecord = {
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
		postCategoryId: string,
		input: UpdatePostCategoryInput,
		actorId: string
	): Promise<PostCategoryRecord> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === postCategoryId && recordItem.deletedAt === null
		);
		if (targetIndex === -1) {
			throw new Error(`Kategori post dengan ID ${postCategoryId} tidak ditemukan.`);
		}

		const existingRecord = this.records[targetIndex];
		const updatedRecord: PostCategoryRecord = {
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

	async softDelete(postCategoryId: string, actorId: string): Promise<void> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === postCategoryId && recordItem.deletedAt === null
		);
		if (targetIndex !== -1) {
			this.records[targetIndex] = {
				...this.records[targetIndex],
				deletedAt: new Date(),
				deletedBy: actorId
			};
		}
	}

	async softDeleteMany(postCategoryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		const idSet = new Set(postCategoryIds);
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
