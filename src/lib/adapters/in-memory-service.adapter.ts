import type { Lang } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	ServicePort,
	ServiceRecord,
	CreateServiceInput,
	UpdateServiceInput
} from '$lib/modules/services';

export class InMemoryServiceAdapter implements ServicePort {
	private records: ServiceRecord[] = [
		{
			id: 'srv-01-en',
			lang: 'EN',
			slug: 'custom-web-applications',
			sortOrder: 1,
			num: '01',
			title: 'Custom Web Applications',
			tagline:
				'Web platforms engineered around your operations — from database to edge deployment.',
			blurb:
				'SaaS products, marketplaces and internal tools that cut manual work and unlock new revenue.',
			tags: ['Fullstack', 'SaaS', 'E-commerce'],
			intro: ['Custom web applications built around your exact workflows.'],
			features: [
				{ value: '01', label: 'Fullstack build with Next.js/React and Node.js' },
				{ value: '02', label: 'Role-based access control' }
			],
			deliverables: ['Design & Architecture', 'Working MVP in 4–8 weeks', 'Source Code + Handover'],
			stack: ['nextjs', 'react', 'typescript', 'nodejs', 'postgresql', 'prisma'],
			outcomes: [
				{ value: 'Eliminate', label: 'Manual spreadsheets' },
				{ value: 'Automate', label: 'Core operations' }
			],
			related: ['frontend-architecture', 'performance-optimization'],
			thumbnailUrl: '/assets/services/web-apps.webp',
			gallery: [],
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'srv-01-id',
			lang: 'ID',
			slug: 'aplikasi-web-kustom',
			sortOrder: 1,
			num: '01',
			title: 'Aplikasi Web Kustom',
			tagline: 'Platform web yang dirancang khusus untuk operasional bisnis Anda.',
			blurb: 'Aplikasi SaaS, marketplace, dan sistem internal yang memangkas pekerjaan manual.',
			tags: ['Fullstack', 'SaaS', 'E-commerce'],
			intro: ['Aplikasi web kustom yang dibangun selaras dengan alur kerja spesifik bisnis Anda.'],
			features: [
				{ value: '01', label: 'Pengembangan Fullstack modern' },
				{ value: '02', label: 'Otentikasi & hak akses berjenjang' }
			],
			deliverables: ['Desain & Arsitektur', 'MVP Siap Pakai 4–8 minggu', 'Source Code Penuh'],
			stack: ['nextjs', 'react', 'typescript', 'nodejs', 'postgresql', 'prisma'],
			outcomes: [
				{ value: 'Kurangi', label: 'Proses spreadsheet manual' },
				{ value: 'Tingkatkan', label: 'Efisiensi waktu kerja' }
			],
			related: ['arsitektur-frontend', 'optimasi-performa'],
			thumbnailUrl: '/assets/services/web-apps.webp',
			gallery: [],
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'srv-02-en',
			lang: 'EN',
			slug: 'frontend-architecture',
			sortOrder: 2,
			num: '02',
			title: 'Frontend Architecture & Design Systems',
			tagline: 'Scalable UI foundations built with modern component frameworks.',
			blurb: 'Design systems, micro-frontends, and accessible component libraries.',
			tags: ['Frontend', 'Design System', 'UI/UX'],
			intro: ['Enterprise-grade UI architecture that keeps development fast and consistent.'],
			features: [
				{ value: '01', label: 'Atomic Design Component Library' },
				{ value: '02', label: 'WCAG 2.1 AA Accessibility' }
			],
			deliverables: ['Component Library', 'Design Tokens', 'Living Documentation'],
			stack: ['svelte', 'typescript', 'tailwind'],
			outcomes: [
				{ value: '50%', label: 'Faster UI feature shipping' },
				{ value: 'Zero', label: 'Visual regression' }
			],
			related: ['custom-web-applications'],
			thumbnailUrl: '/assets/services/design-systems.webp',
			gallery: [],
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'srv-02-id',
			lang: 'ID',
			slug: 'arsitektur-frontend',
			sortOrder: 2,
			num: '02',
			title: 'Arsitektur Frontend & Sistem Desain',
			tagline: 'Fondasi UI skalabel dengan library komponen modern dan aksesibel.',
			blurb: 'Sistem desain terstandar untuk mempercepat delivery produk tim Anda.',
			tags: ['Frontend', 'Design System', 'UI/UX'],
			intro: ['Arsitektur frontend terstruktur yang menjaga konsistensi antarmuka aplikasi.'],
			features: [
				{ value: '01', label: 'Atomic Design Library' },
				{ value: '02', label: 'Aksesibilitas Standar WCAG' }
			],
			deliverables: ['Library Komponen', 'Dokumentasi Interaktif'],
			stack: ['svelte', 'typescript', 'tailwind'],
			outcomes: [
				{ value: '2x', label: 'Pengembangan fitur lebih cepat' },
				{ value: '100%', label: 'Tampilan konsisten' }
			],
			related: ['aplikasi-web-kustom'],
			thumbnailUrl: '/assets/services/design-systems.webp',
			gallery: [],
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		}
	];

	async listActive(targetLanguage?: Lang): Promise<ServiceRecord[]> {
		return this.records
			.filter((recordItem) => {
				const isNotDeleted = recordItem.deletedAt === null;
				const matchesLanguage = targetLanguage ? recordItem.lang === targetLanguage : true;
				return isNotDeleted && matchesLanguage;
			})
			.sort((firstRecord, secondRecord) => firstRecord.sortOrder - secondRecord.sortOrder);
	}

	async findById(serviceId: string): Promise<ServiceRecord | null> {
		const foundItem = this.records.find(
			(recordItem) => recordItem.id === serviceId && recordItem.deletedAt === null
		);
		return foundItem ?? null;
	}

	async findBySlug(slug: string, targetLanguage: Lang): Promise<ServiceRecord | null> {
		const foundItem = this.records.find(
			(recordItem) =>
				recordItem.slug === slug &&
				recordItem.lang === targetLanguage &&
				recordItem.deletedAt === null
		);
		return foundItem ?? null;
	}

	async create(input: CreateServiceInput, actorId: string): Promise<ServiceRecord> {
		const generatedId = `srv-${Date.now()}`;
		const createdRecord: ServiceRecord = {
			id: generatedId,
			lang: input.lang,
			slug: input.slug,
			sortOrder: input.sortOrder ?? this.records.length + 1,
			num: input.num ?? `0${this.records.length + 1}`,
			title: input.title,
			tagline: input.tagline ?? '',
			blurb: input.blurb ?? '',
			tags: input.tags ?? [],
			intro: input.intro ?? [],
			features: input.features ?? [],
			deliverables: input.deliverables ?? [],
			stack: input.stack ?? [],
			outcomes: input.outcomes ?? [],
			related: input.related ?? [],
			thumbnailUrl: input.thumbnailUrl ?? '',
			gallery: input.gallery ?? [],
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
		serviceId: string,
		input: UpdateServiceInput,
		actorId: string
	): Promise<ServiceRecord> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === serviceId && recordItem.deletedAt === null
		);
		if (targetIndex === -1) {
			throw new Error(`Layanan dengan ID ${serviceId} tidak ditemukan.`);
		}

		const existingRecord = this.records[targetIndex];
		const updatedRecord: ServiceRecord = {
			...existingRecord,
			lang: input.lang ?? existingRecord.lang,
			slug: input.slug ?? existingRecord.slug,
			sortOrder: input.sortOrder !== undefined ? input.sortOrder : existingRecord.sortOrder,
			num: input.num !== undefined ? input.num : existingRecord.num,
			title: input.title ?? existingRecord.title,
			tagline: input.tagline !== undefined ? input.tagline : existingRecord.tagline,
			blurb: input.blurb !== undefined ? input.blurb : existingRecord.blurb,
			tags: input.tags ?? existingRecord.tags,
			intro: input.intro ?? existingRecord.intro,
			features: input.features ?? existingRecord.features,
			deliverables: input.deliverables ?? existingRecord.deliverables,
			stack: input.stack ?? existingRecord.stack,
			outcomes: input.outcomes ?? existingRecord.outcomes,
			related: input.related ?? existingRecord.related,
			thumbnailUrl:
				input.thumbnailUrl !== undefined ? input.thumbnailUrl : existingRecord.thumbnailUrl,
			gallery: input.gallery !== undefined ? input.gallery : existingRecord.gallery,
			updatedAt: new Date(),
			updatedBy: actorId
		};

		this.records[targetIndex] = updatedRecord;
		return updatedRecord;
	}

	async softDelete(serviceId: string, actorId: string): Promise<void> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === serviceId && recordItem.deletedAt === null
		);
		if (targetIndex !== -1) {
			this.records[targetIndex] = {
				...this.records[targetIndex],
				deletedAt: new Date(),
				deletedBy: actorId
			};
		}
	}

	async softDeleteMany(serviceIds: string[], actorId: string): Promise<BulkDeleteResult> {
		const idSet = new Set(serviceIds);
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
