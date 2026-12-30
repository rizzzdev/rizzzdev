import type { Lang } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	ProjectPort,
	ProjectRecord,
	CreateProjectInput,
	UpdateProjectInput
} from '$lib/modules/projects';

export class InMemoryProjectAdapter implements ProjectPort {
	private nextSequence = 1;
	private records: ProjectRecord[] = [
		{
			id: 'proj-01-en',
			lang: 'EN',
			slug: 'rizzzdev-portfolio-cms',
			sortOrder: 1,
			category: 'fullstack',
			year: '2026',
			title: 'rizzzdev Portfolio CMS Platform',
			summary:
				'A unified high-performance portfolio and content management system built with Bun and SvelteKit.',
			problem:
				'Managing two separate codebases created deployment latency and inconsistent authentication state.',
			solution: [
				'Unified into a single Bun 1.4+ runtime with SvelteKit 2',
				'Type-safe Prisma v7 contract'
			],
			kpis: [
				{ value: '100%', label: 'Type safety' },
				{ value: '<50ms', label: 'Server response time' },
				{ value: 'Zero', label: 'External auth dependencies' }
			],
			features: [
				{ value: '01', label: 'Fullstack CMS with SSR' },
				{ value: '02', label: 'Deterministic 4-State UI Matrix' },
				{ value: '03', label: 'Role-based access' }
			],
			stack: ['bun', 'svelte', 'typescript', 'tailwind', 'postgresql', 'prisma'],
			demoUrl: 'https://rizzz.dev',
			githubUrl: 'https://github.com/rizzzdev/rizzzdev',
			related: ['design-system-foundation'],
			thumbnailUrl: '/assets/projects/portfolio-cms.webp',
			gallery: [],
			selected: true,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'proj-01-id',
			lang: 'ID',
			slug: 'platform-cms-portofolio-rizzzdev',
			sortOrder: 1,
			category: 'fullstack',
			year: '2026',
			title: 'Platform CMS Portofolio rizzzdev',
			summary:
				'Sistem portofolio dan manajemen konten terpadu berperforma tinggi berbasis Bun dan SvelteKit.',
			problem:
				'Mengelola 2 codebase terpisah menimbulkan latensi deployment dan inkonsistensi autentikasi.',
			solution: [
				'Unifikasi ke runtime Bun 1.4+ tunggal dengan SvelteKit 2',
				'Kontrak data type-safe Prisma v7'
			],
			kpis: [
				{ value: '100%', label: 'Type-safety' },
				{ value: '<50ms', label: 'Response time' },
				{ value: 'Nol', label: 'Ketergantungan library luar' }
			],
			features: [
				{ value: '01', label: 'CMS Fullstack dengan SSR aktif' },
				{ value: '02', label: '4-State UI Matrix' },
				{ value: '03', label: 'Manajemen hak akses aman' }
			],
			stack: ['bun', 'svelte', 'typescript', 'tailwind', 'postgresql', 'prisma'],
			demoUrl: 'https://rizzz.dev',
			githubUrl: 'https://github.com/rizzzdev/rizzzdev',
			related: ['fondasi-sistem-desain'],
			thumbnailUrl: '/assets/projects/portfolio-cms.webp',
			gallery: [],
			selected: true,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'proj-02-en',
			lang: 'EN',
			slug: 'enterprise-design-system',
			sortOrder: 2,
			category: 'frontend',
			year: '2025',
			title: 'Enterprise Design System & Token Architecture',
			summary: 'Comprehensive atomic UI component system with strict accessibility standards.',
			problem:
				'Fragmented UI components caused inconsistent brand experience across multiple subdomains.',
			solution: [
				'Built universal component library in Svelte 5',
				'Defined centralized design tokens in CSS'
			],
			kpis: [
				{ value: '60%', label: 'Reduction in UI delivery time' },
				{ value: '100%', label: 'WCAG AA Compliance' }
			],
			features: [
				{ value: '01', label: 'Atomic components' },
				{ value: '02', label: 'Theme switcher' },
				{ value: '03', label: 'Accessibility tests' }
			],
			stack: ['svelte', 'typescript', 'tailwind'],
			demoUrl: 'https://ui.rizzz.dev',
			githubUrl: 'https://github.com/rizzzdev/design-system',
			related: ['rizzzdev-portfolio-cms'],
			thumbnailUrl: '/assets/projects/design-system.webp',
			gallery: [],
			selected: true,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'proj-02-id',
			lang: 'ID',
			slug: 'fondasi-sistem-desain',
			sortOrder: 2,
			category: 'frontend',
			year: '2025',
			title: 'Sistem Desain Enterprise & Arsitektur Token',
			summary: 'Sistem komponen antarmuka modular dengan standar aksesibilitas tinggi.',
			problem:
				'Komponen UI yang terfragmentasi membuat tampilan di berbagai subdomain tidak seragam.',
			solution: ['Membangun library komponen universal di Svelte 5', 'Menetapkan token terpusat'],
			kpis: [
				{ value: '60%', label: 'Penyelesaian UI lebih cepat' },
				{ value: '100%', label: 'Kepatuhan WCAG AA' }
			],
			features: [
				{ value: '01', label: 'Komponen atomic' },
				{ value: '02', label: 'Pengganti tema gelap/terang' },
				{ value: '03', label: 'Uji aksesibilitas' }
			],
			stack: ['svelte', 'typescript', 'tailwind'],
			demoUrl: 'https://ui.rizzz.dev',
			githubUrl: 'https://github.com/rizzzdev/design-system',
			related: ['platform-cms-portofolio-rizzzdev'],
			thumbnailUrl: '/assets/projects/design-system.webp',
			gallery: [],
			selected: true,
			createdAt: new Date('2026-01-01T00:00:00Z'),
			updatedAt: new Date('2026-01-01T00:00:00Z'),
			deletedAt: null,
			createdBy: 'seed',
			updatedBy: null,
			deletedBy: null
		}
	];

	async listActive(targetLanguage?: Lang, categorySlug?: string): Promise<ProjectRecord[]> {
		return this.records
			.filter((recordItem) => {
				const isNotDeleted = recordItem.deletedAt === null;
				const matchesLanguage = targetLanguage ? recordItem.lang === targetLanguage : true;
				const matchesCategory = categorySlug ? recordItem.category === categorySlug : true;
				return isNotDeleted && matchesLanguage && matchesCategory;
			})
			.sort((firstRecord, secondRecord) => firstRecord.sortOrder - secondRecord.sortOrder);
	}

	async listSelected(targetLanguage?: Lang): Promise<ProjectRecord[]> {
		return this.records
			.filter((recordItem) => {
				const isNotDeleted = recordItem.deletedAt === null;
				const matchesLanguage = targetLanguage ? recordItem.lang === targetLanguage : true;
				return isNotDeleted && matchesLanguage && recordItem.selected;
			})
			.sort((firstRecord, secondRecord) => firstRecord.sortOrder - secondRecord.sortOrder);
	}

	async findById(projectId: string): Promise<ProjectRecord | null> {
		const foundItem = this.records.find(
			(recordItem) => recordItem.id === projectId && recordItem.deletedAt === null
		);
		return foundItem ?? null;
	}

	async findBySlug(slug: string, targetLanguage: Lang): Promise<ProjectRecord | null> {
		const foundItem = this.records.find(
			(recordItem) =>
				recordItem.slug === slug &&
				recordItem.lang === targetLanguage &&
				recordItem.deletedAt === null
		);
		return foundItem ?? null;
	}

	async create(input: CreateProjectInput, actorId: string): Promise<ProjectRecord> {
		const generatedId = `proj-${Date.now()}-${this.nextSequence++}`;
		const createdRecord: ProjectRecord = {
			id: generatedId,
			lang: input.lang,
			slug: input.slug,
			sortOrder: input.sortOrder ?? this.records.length + 1,
			category: input.category ?? '',
			year: input.year ?? `${new Date().getFullYear()}`,
			title: input.title,
			summary: input.summary ?? '',
			problem: input.problem ?? '',
			solution: input.solution ?? [],
			kpis: input.kpis ?? [],
			features: input.features ?? [],
			stack: input.stack ?? [],
			demoUrl: input.demoUrl ?? '',
			githubUrl: input.githubUrl ?? '',
			related: input.related ?? [],
			thumbnailUrl: input.thumbnailUrl ?? '',
			gallery: input.gallery ?? [],
			selected: input.selected ?? false,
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
		projectId: string,
		input: UpdateProjectInput,
		actorId: string
	): Promise<ProjectRecord> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === projectId && recordItem.deletedAt === null
		);
		if (targetIndex === -1) {
			throw new Error(`Proyek dengan ID ${projectId} tidak ditemukan.`);
		}

		const existingRecord = this.records[targetIndex];
		const updatedRecord: ProjectRecord = {
			...existingRecord,
			lang: input.lang ?? existingRecord.lang,
			slug: input.slug ?? existingRecord.slug,
			sortOrder: input.sortOrder !== undefined ? input.sortOrder : existingRecord.sortOrder,
			category: input.category !== undefined ? input.category : existingRecord.category,
			year: input.year !== undefined ? input.year : existingRecord.year,
			title: input.title ?? existingRecord.title,
			summary: input.summary !== undefined ? input.summary : existingRecord.summary,
			problem: input.problem !== undefined ? input.problem : existingRecord.problem,
			solution: input.solution ?? existingRecord.solution,
			kpis: input.kpis ?? existingRecord.kpis,
			features: input.features ?? existingRecord.features,
			stack: input.stack ?? existingRecord.stack,
			demoUrl: input.demoUrl !== undefined ? input.demoUrl : existingRecord.demoUrl,
			githubUrl: input.githubUrl !== undefined ? input.githubUrl : existingRecord.githubUrl,
			related: input.related ?? existingRecord.related,
			thumbnailUrl:
				input.thumbnailUrl !== undefined ? input.thumbnailUrl : existingRecord.thumbnailUrl,
			gallery: input.gallery !== undefined ? input.gallery : existingRecord.gallery,
			selected: input.selected !== undefined ? input.selected : existingRecord.selected,
			updatedAt: new Date(),
			updatedBy: actorId
		};

		this.records[targetIndex] = updatedRecord;
		return updatedRecord;
	}

	async toggleSelected(projectId: string, actorId: string): Promise<ProjectRecord> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === projectId && recordItem.deletedAt === null
		);
		if (targetIndex === -1) {
			throw new Error(`Proyek dengan ID ${projectId} tidak ditemukan.`);
		}

		const existingRecord = this.records[targetIndex];
		const updatedRecord: ProjectRecord = {
			...existingRecord,
			selected: !existingRecord.selected,
			updatedAt: new Date(),
			updatedBy: actorId
		};

		this.records[targetIndex] = updatedRecord;
		return updatedRecord;
	}

	async softDelete(projectId: string, actorId: string): Promise<void> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === projectId && recordItem.deletedAt === null
		);
		if (targetIndex !== -1) {
			this.records[targetIndex] = {
				...this.records[targetIndex],
				deletedAt: new Date(),
				deletedBy: actorId
			};
		}
	}

	async softDeleteMany(projectIds: string[], actorId: string): Promise<BulkDeleteResult> {
		const idSet = new Set(projectIds);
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
