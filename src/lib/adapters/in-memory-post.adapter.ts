import type { Lang, PostStatus } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { PostPort, PostRecord, CreatePostInput, UpdatePostInput } from '$lib/modules/posts';

export class InMemoryPostAdapter implements PostPort {
	private records: PostRecord[] = [
		{
			id: 'post-01-en',
			lang: 'EN',
			slug: 'building-zero-latency-web-apps-with-bun-sveltekit',
			sortOrder: 1,
			status: 'PUBLISHED',
			category: 'performance',
			date: '2026-03-01',
			title: 'Building Zero-Latency Web Applications with Bun and SvelteKit 2',
			excerpt:
				'How combining Bun runtime with SvelteKit SSR and runes eliminates frontend and backend friction.',
			body: [
				'Modern web architectures often suffer from layer sprawl.',
				'By unifying the runtime under Bun 1.4+ and embracing Svelte 5 runes, we achieve true zero-latency delivery.'
			],
			faq: [
				{
					q: 'Why Bun instead of Node.js?',
					a: 'Bun provides instant startup, native TypeScript execution, and dramatically faster package installations.'
				}
			],
			related: ['micro-frontends-clean-architecture'],
			thumbnailUrl: '/assets/blog/bun-sveltekit.webp',
			createdAt: new Date('2026-03-01T00:00:00Z'),
			updatedAt: new Date('2026-03-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'post-01-id',
			lang: 'ID',
			slug: 'membangun-aplikasi-web-performa-tinggi-bun-sveltekit',
			sortOrder: 1,
			status: 'PUBLISHED',
			category: 'performance',
			date: '2026-03-01',
			title: 'Membangun Aplikasi Web Berperforma Tinggi dengan Bun dan SvelteKit 2',
			excerpt:
				'Cara menggabungkan runtime Bun dengan SSR SvelteKit dan runes untuk arsitektur web modern tanpa latensi.',
			body: [
				'Arsitektur web modern kerap terbebani oleh pemisahan frontend dan backend yang berlebihan.',
				'Dengan menyatukan runtime pada Bun 1.4+ dan memanfaatkan runes Svelte 5, performa aplikasi meningkat signifikan.'
			],
			faq: [
				{
					q: 'Mengapa memilih Bun dibanding Node.js tradisional?',
					a: 'Bun memberikan waktu startup instan, eksekusi TypeScript native, dan package manager yang jauh lebih cepat.'
				}
			],
			related: ['arsitektur-bersih-frontend'],
			thumbnailUrl: '/assets/blog/bun-sveltekit.webp',
			createdAt: new Date('2026-03-01T00:00:00Z'),
			updatedAt: new Date('2026-03-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'post-02-en',
			lang: 'EN',
			slug: 'clean-architecture-in-svelte-5',
			sortOrder: 2,
			status: 'PUBLISHED',
			category: 'architecture',
			date: '2026-02-15',
			title: 'Clean Hexagonal Architecture in Modern Svelte 5',
			excerpt:
				'Separating domain logic from UI rendering with dependency injection containers and typed ports.',
			body: [
				'Framework-agnostic domain logic allows seamless migrations from prototype mocks to production databases.'
			],
			faq: [
				{
					q: 'Does clean architecture slow down prototyping?',
					a: 'Not when lightweight in-memory adapters are used to mock ports with zero database friction.'
				}
			],
			related: ['building-zero-latency-web-apps-with-bun-sveltekit'],
			thumbnailUrl: '/assets/blog/clean-arch.webp',
			createdAt: new Date('2026-02-15T00:00:00Z'),
			updatedAt: new Date('2026-02-15T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'post-02-id',
			lang: 'ID',
			slug: 'arsitektur-bersih-frontend',
			sortOrder: 2,
			status: 'PUBLISHED',
			category: 'architecture',
			date: '2026-02-15',
			title: 'Penerapan Clean Architecture pada Aplikasi Svelte 5 Modern',
			excerpt:
				'Memisahkan domain bisnis dari komponen UI menggunakan pola port, adapter, dan dependency injection.',
			body: [
				'Domain logic yang independen dari framework memudahkan migrasi dari mock prototipe ke database PostgreSQL produksi.'
			],
			faq: [
				{
					q: 'Apakah clean architecture memperlambat pembuatan prototipe?',
					a: 'Tidak, justru mempercepat karena adapter in-memory memungkinkan pengujian UI interaktif tanpa ketergantungan database.'
				}
			],
			related: ['membangun-aplikasi-web-performa-tinggi-bun-sveltekit'],
			thumbnailUrl: '/assets/blog/clean-arch.webp',
			createdAt: new Date('2026-02-15T00:00:00Z'),
			updatedAt: new Date('2026-02-15T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		}
	];

	async listActive(
		targetLanguage?: Lang,
		categorySlug?: string,
		statusFilter?: PostStatus
	): Promise<PostRecord[]> {
		return this.records
			.filter((recordItem) => {
				const isNotDeleted = recordItem.deletedAt === null;
				const matchesLanguage = targetLanguage ? recordItem.lang === targetLanguage : true;
				const matchesCategory = categorySlug ? recordItem.category === categorySlug : true;
				const matchesStatus = statusFilter ? recordItem.status === statusFilter : true;
				return isNotDeleted && matchesLanguage && matchesCategory && matchesStatus;
			})
			.sort((firstRecord, secondRecord) => firstRecord.sortOrder - secondRecord.sortOrder);
	}

	async findById(postId: string): Promise<PostRecord | null> {
		const foundItem = this.records.find(
			(recordItem) => recordItem.id === postId && recordItem.deletedAt === null
		);
		return foundItem ?? null;
	}

	async findBySlug(slug: string, targetLanguage: Lang): Promise<PostRecord | null> {
		const foundItem = this.records.find(
			(recordItem) =>
				recordItem.slug === slug &&
				recordItem.lang === targetLanguage &&
				recordItem.deletedAt === null
		);
		return foundItem ?? null;
	}

	async create(input: CreatePostInput, actorId: string): Promise<PostRecord> {
		const generatedId = `post-${Date.now()}`;
		const createdRecord: PostRecord = {
			id: generatedId,
			lang: input.lang,
			slug: input.slug,
			sortOrder: input.sortOrder ?? this.records.length + 1,
			status: input.status ?? 'PUBLISHED',
			category: input.category ?? '',
			date: input.date ?? new Date().toISOString().split('T')[0],
			title: input.title,
			excerpt: input.excerpt ?? '',
			body: input.body ?? [],
			faq: input.faq ?? [],
			related: input.related ?? [],
			thumbnailUrl: input.thumbnailUrl ?? '',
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

	async update(postId: string, input: UpdatePostInput, actorId: string): Promise<PostRecord> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === postId && recordItem.deletedAt === null
		);
		if (targetIndex === -1) {
			throw new Error(`Artikel dengan ID ${postId} tidak ditemukan.`);
		}

		const existingRecord = this.records[targetIndex];
		const updatedRecord: PostRecord = {
			...existingRecord,
			lang: input.lang ?? existingRecord.lang,
			slug: input.slug ?? existingRecord.slug,
			sortOrder: input.sortOrder !== undefined ? input.sortOrder : existingRecord.sortOrder,
			status: input.status !== undefined ? input.status : existingRecord.status,
			category: input.category !== undefined ? input.category : existingRecord.category,
			date: input.date !== undefined ? input.date : existingRecord.date,
			title: input.title ?? existingRecord.title,
			excerpt: input.excerpt !== undefined ? input.excerpt : existingRecord.excerpt,
			body: input.body ?? existingRecord.body,
			faq: input.faq ?? existingRecord.faq,
			related: input.related ?? existingRecord.related,
			thumbnailUrl:
				input.thumbnailUrl !== undefined ? input.thumbnailUrl : existingRecord.thumbnailUrl,
			updatedAt: new Date(),
			updatedBy: actorId
		};

		this.records[targetIndex] = updatedRecord;
		return updatedRecord;
	}

	async softDelete(postId: string, actorId: string): Promise<void> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === postId && recordItem.deletedAt === null
		);
		if (targetIndex !== -1) {
			this.records[targetIndex] = {
				...this.records[targetIndex],
				deletedAt: new Date(),
				deletedBy: actorId
			};
		}
	}

	async softDeleteMany(postIds: string[], actorId: string): Promise<BulkDeleteResult> {
		const idSet = new Set(postIds);
		const now = new Date();
		const deletedItems: BulkDeleteResult['deletedItems'] = [];
		this.records = this.records.map((recordItem) => {
			if (recordItem.deletedAt === null && idSet.has(recordItem.id)) {
				deletedItems.push({
					id: recordItem.id,
					label: recordItem.title,
					slug: recordItem.slug,
					lang: recordItem.lang
				});
				return { ...recordItem, deletedAt: now, deletedBy: actorId };
			}
			return recordItem;
		});
		return { deletedCount: deletedItems.length, deletedItems };
	}
}
