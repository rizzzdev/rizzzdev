import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	TechStackPort,
	TechStackRecord,
	CreateTechStackInput,
	UpdateTechStackInput
} from '$lib/modules/tech-stack';

export class InMemoryTechStackAdapter implements TechStackPort {
	private records: TechStackRecord[] = [
		{
			id: 'tech-01',
			slug: 'svelte',
			name: 'Svelte 5',
			role: 'Frontend Framework',
			sortOrder: 1,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'tech-02',
			slug: 'typescript',
			name: 'TypeScript',
			role: 'Language',
			sortOrder: 2,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'tech-03',
			slug: 'bun',
			name: 'Bun 1.4',
			role: 'Runtime Engine',
			sortOrder: 3,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'tech-04',
			slug: 'tailwind',
			name: 'Tailwind CSS v4',
			role: 'Styling Engine',
			sortOrder: 4,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'tech-05',
			slug: 'postgresql',
			name: 'PostgreSQL',
			role: 'Relational Database',
			sortOrder: 5,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'tech-06',
			slug: 'prisma',
			name: 'Prisma v7',
			role: 'Type-Safe ORM',
			sortOrder: 6,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'tech-07',
			slug: 'docker',
			name: 'Docker',
			role: 'Containerization',
			sortOrder: 7,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'tech-08',
			slug: 'redis',
			name: 'Redis',
			role: 'Cache Layer',
			sortOrder: 8,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		}
	];

	async listActive(): Promise<TechStackRecord[]> {
		return this.records
			.filter((recordItem) => recordItem.deletedAt === null)
			.sort((firstRecord, secondRecord) => firstRecord.sortOrder - secondRecord.sortOrder);
	}

	async findById(techStackId: string): Promise<TechStackRecord | null> {
		const foundItem = this.records.find(
			(recordItem) => recordItem.id === techStackId && recordItem.deletedAt === null
		);
		return foundItem ?? null;
	}

	async create(input: CreateTechStackInput, actorId: string): Promise<TechStackRecord> {
		const generatedId = `tech-${Date.now()}`;
		const createdRecord: TechStackRecord = {
			id: generatedId,
			slug: input.slug,
			name: input.name,
			role: input.role ?? '',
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
		techStackId: string,
		input: UpdateTechStackInput,
		actorId: string
	): Promise<TechStackRecord> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === techStackId && recordItem.deletedAt === null
		);
		if (targetIndex === -1) {
			throw new Error(`Tech stack dengan ID ${techStackId} tidak ditemukan.`);
		}

		const existingRecord = this.records[targetIndex];
		const updatedRecord: TechStackRecord = {
			...existingRecord,
			slug: input.slug ?? existingRecord.slug,
			name: input.name ?? existingRecord.name,
			role: input.role !== undefined ? input.role : existingRecord.role,
			sortOrder: input.sortOrder !== undefined ? input.sortOrder : existingRecord.sortOrder,
			updatedAt: new Date(),
			updatedBy: actorId
		};

		this.records[targetIndex] = updatedRecord;
		return updatedRecord;
	}

	async softDelete(techStackId: string, actorId: string): Promise<void> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === techStackId && recordItem.deletedAt === null
		);
		if (targetIndex !== -1) {
			this.records[targetIndex] = {
				...this.records[targetIndex],
				deletedAt: new Date(),
				deletedBy: actorId
			};
		}
	}

	async softDeleteMany(techStackIds: string[], actorId: string): Promise<BulkDeleteResult> {
		const idSet = new Set(techStackIds);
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
