import { describe, expect, it } from 'bun:test';
import { InMemoryAuditLogAdapter } from '$lib/adapters/in-memory-audit-log.adapter';
import { InMemoryProjectAdapter } from '$lib/adapters/in-memory-project.adapter';
import { InMemoryProjectCategoryAdapter } from '$lib/adapters/in-memory-project-category.adapter';
import { InMemoryTechStackAdapter } from '$lib/adapters/in-memory-tech-stack.adapter';
import { AuditLogRepository, AuditLogService } from '$lib/modules/audit-logs';
import { ProjectCategoryRepository, ProjectCategoryService } from '$lib/modules/project-category';
import {
	ProjectRepository,
	ProjectService,
	buildResolvedImportPayload,
	collectReferencedMediaFiles,
	importProjectDocument,
	importProjectDocumentSchema,
	parseValueLabelPairsFromForm
} from '$lib/modules/projects';
import { TechStackRepository, TechStackService } from '$lib/modules/tech-stack';
import { splitParagraphs, toSummaryExcerpt } from '$lib/features/portfolio/text';
import { GET as getMasterData } from '../src/routes/api/v1/portfolio/master-data/+server';

function createTestDeps() {
	const projectService = new ProjectService(new ProjectRepository(new InMemoryProjectAdapter()));
	const techStackService = new TechStackService(
		new TechStackRepository(new InMemoryTechStackAdapter())
	);
	const projectCategoryService = new ProjectCategoryService(
		new ProjectCategoryRepository(new InMemoryProjectCategoryAdapter())
	);
	const auditLogService = new AuditLogService(
		new AuditLogRepository(new InMemoryAuditLogAdapter())
	);

	return {
		projectService,
		techStackService,
		projectCategoryService,
		auditLogService
	};
}

const sampleDocument = {
	$schema: 'rizzzdev-porto/work-document/v1',
	slug: 'smart-inventory-hub',
	category: 'automation-ops',
	year: '2026',
	sortOrder: 3,
	selected: true,
	stack: ['svelte', 'typescript', 'redis-streams'],
	suggestedStacks: [{ slug: 'redis-streams', name: 'Redis Streams', role: 'Queue' }],
	demoUrl: 'https://demo.example.com',
	githubUrl: '',
	related: [],
	en: {
		title: 'Smart Inventory Hub — Real-Time Stock Sync',
		summary:
			'Eliminated overselling across three storefronts by unifying manual stock updates into one event-driven ledger.',
		problem:
			'Store staff copied order counts between spreadsheets and chat, causing frequent stockouts during flash sales.',
		solution: [
			'Consolidated stock mutations into a single idempotent ledger with sub-second sync across storefronts.',
			'Added Redis Streams queuing and automated low-stock alerts so peak traffic never drops orders.'
		],
		features: [
			{ value: '01', label: 'Idempotent webhook ingestion preventing duplicate stock deductions' },
			{ value: '02', label: 'Live stock reconciliation dashboard with audit trail' }
		],
		kpis: [
			{ value: '0', label: 'Oversold orders recorded after rollout' },
			{ value: '< 150ms', label: 'Stock sync propagation across channels' }
		]
	},
	id: {
		title: 'Smart Inventory Hub — Sinkronisasi Stok Real-Time',
		summary:
			'Menghilangkan overselling di tiga toko dengan menyatukan pembaruan stok manual ke satu ledger terpusat.',
		problem:
			'Staf toko menyalin jumlah pesanan antar spreadsheet dan chat sehingga stok sering selisih saat flash sale.',
		solution: [
			'Menyatukan mutasi stok ke satu ledger idempoten dengan sinkronisasi di bawah satu detik.',
			'Menambahkan antrean Redis Streams dan peringatan stok menipis otomatis agar trafik puncak tetap aman.'
		],
		features: [
			{ value: '01', label: 'Ingesti webhook idempoten untuk mencegah pemotongan stok ganda' },
			{ value: '02', label: 'Dashboard rekonsiliasi stok langsung dengan jejak audit' }
		],
		kpis: [
			{ value: '0', label: 'Kasus overselling setelah peluncuran sistem' },
			{ value: '< 150ms', label: 'Propagasi sinkronisasi stok antar kanal' }
		]
	}
};

describe('Phase 15 — Bilingual Project JSON Import, Key Highlights & Master Data Endpoint', () => {
	it('validates bilingual work JSON document and rejects invalid slugs', () => {
		const valid = importProjectDocumentSchema.safeParse(sampleDocument);
		expect(valid.success).toBe(true);

		const invalidSlug = importProjectDocumentSchema.safeParse({
			...sampleDocument,
			slug: 'Invalid Slug!'
		});
		expect(invalidSlug.success).toBe(false);
	});

	it('parses ValueLabelPair arrays for both features and kpis from JSON or line fallback', () => {
		const formData = new FormData();
		formData.set(
			'features_json',
			JSON.stringify([
				{ value: '01', label: 'Custom Auth' },
				{ value: '  ', label: '   ' },
				{ value: '02', label: 'Audit Trail' }
			])
		);
		formData.set('kpis', '99.9% uptime\n< 100ms response');

		expect(parseValueLabelPairsFromForm(formData, 'features')).toEqual([
			{ value: '01', label: 'Custom Auth' },
			{ value: '02', label: 'Audit Trail' }
		]);
		expect(parseValueLabelPairsFromForm(formData, 'kpis')).toEqual([
			{ value: '', label: '99.9% uptime' },
			{ value: '', label: '< 100ms response' }
		]);
	});

	it('imports bilingual document, auto-registers missing master data, and supports media-safe upsert', async () => {
		const deps = createTestDeps();
		const parsed = importProjectDocumentSchema.parse(sampleDocument);

		// 1. Create both EN & ID + auto-register missing stack & category
		const created = await importProjectDocument(deps, parsed, {
			conflictMode: 'fail',
			preserveMedia: true,
			autoRegisterMasterData: true,
			actorId: 'admin'
		});

		expect(created.en.slug).toBe('smart-inventory-hub');
		expect(created.id.slug).toBe('smart-inventory-hub');
		expect(created.en.features).toHaveLength(2);
		expect(created.id.features[0]?.value).toBe('01');
		expect(created.registeredStacks).toEqual(['redis-streams']);
		expect(created.registeredCategory).toBe('automation-ops');

		const stacks = await deps.techStackService.listActive();
		const registeredRedis = stacks.find((item) => item.slug === 'redis-streams');
		expect(registeredRedis?.name).toBe('Redis Streams');
		expect(registeredRedis?.role).toBe('Queue');

		// 2. Fail mode rejects duplicate slug
		await expect(
			importProjectDocument(deps, parsed, {
				conflictMode: 'fail',
				preserveMedia: true,
				autoRegisterMasterData: false,
				actorId: 'admin'
			})
		).rejects.toThrow(/sudah terdaftar/);

		// 3. Simulate uploaded thumbnail in production, then upsert without media in JSON
		await deps.projectService.updateProject(
			created.en.id,
			{ thumbnailUrl: '/uploads/prod-cover.webp' },
			'admin'
		);

		const updatedDoc = importProjectDocumentSchema.parse({
			...sampleDocument,
			en: { ...sampleDocument.en, title: 'Smart Inventory Hub — Revised Title' }
		});
		const upserted = await importProjectDocument(deps, updatedDoc, {
			conflictMode: 'upsert',
			preserveMedia: true,
			autoRegisterMasterData: false,
			actorId: 'admin'
		});

		expect(upserted.en.title).toBe('Smart Inventory Hub — Revised Title');
		expect(upserted.en.thumbnailUrl).toBe('/uploads/prod-cover.webp');
	});

	it('serves public master-data JSON from GET /api/v1/portfolio/master-data', async () => {
		const response = await getMasterData({} as Parameters<typeof getMasterData>[0]);
		expect(response.status).toBe(200);
		const body = (await response.json()) as {
			source: string;
			techStacks: Array<{ slug: string; name: string }>;
			projectCategories: Array<{ slug: string; name: string }>;
			postCategories: Array<{ slug: string; name: string }>;
		};
		expect(['database', 'fallback']).toContain(body.source);
		expect(body.techStacks.length).toBeGreaterThan(0);
		expect(body.projectCategories.length).toBeGreaterThan(0);
		expect(body.postCategories.length).toBeGreaterThan(0);
	});

	it('splits multi-paragraph summaries cleanly and produces word-safe SEO excerpts', () => {
		const multiParagraph =
			'Paragraf pertama menjelaskan konteks pengguna sehari-hari dengan bahasa sederhana.\n\nParagraf kedua memaparkan pain point nyata di lapangan secara terstruktur dan apa adanya tanpa dilebih-lebihkan.';
		expect(splitParagraphs(multiParagraph)).toHaveLength(2);

		const excerpt = toSummaryExcerpt(multiParagraph, 60);
		expect(excerpt.length).toBeLessThanOrEqual(60);
		expect(excerpt.endsWith('…')).toBe(true);
		expect(toSummaryExcerpt('   Singkat saja.  ', 160)).toBe('Singkat saja.');
	});

	it('collects media fileRefs, resolves uploaded URLs per locale, and persists localized galleries', async () => {
		const docWithMediaRefs = {
			...sampleDocument,
			slug: 'doc-with-gallery-refs',
			thumbnailRef: '01-home.png',
			en: {
				...sampleDocument.en,
				galleryRefs: [
					{
						fileRef: '01-home.png',
						alt: 'Public overview screen',
						caption: 'Shows key metrics at a glance.',
						tag: 'Public'
					}
				]
			},
			id: {
				...sampleDocument.id,
				galleryRefs: [
					{
						fileRef: '01-home.png',
						alt: 'Layar ringkasan publik',
						caption: 'Menampilkan ringkasan utama secara langsung.',
						tag: 'Publik'
					}
				]
			}
		};

		const parsed = importProjectDocumentSchema.parse(docWithMediaRefs);
		expect(collectReferencedMediaFiles(parsed)).toEqual(['01-home.png']);

		const resolvedRaw = buildResolvedImportPayload(JSON.stringify(docWithMediaRefs), {
			'01-home.png': '/uploads/01-home.webp'
		});
		const resolvedParsed = importProjectDocumentSchema.parse(JSON.parse(resolvedRaw));
		expect(resolvedParsed.thumbnailUrl).toBe('/uploads/01-home.webp');
		expect(resolvedParsed.en.gallery?.[0]?.alt).toBe('Public overview screen');
		expect(resolvedParsed.id.gallery?.[0]?.alt).toBe('Layar ringkasan publik');

		const deps = createTestDeps();
		const imported = await importProjectDocument(deps, resolvedParsed, {
			conflictMode: 'fail',
			preserveMedia: true,
			autoRegisterMasterData: true,
			actorId: 'admin'
		});
		expect(imported.en.thumbnailUrl).toBe('/uploads/01-home.webp');
		expect(imported.en.gallery[0]?.url).toBe('/uploads/01-home.webp');
		expect(imported.en.gallery[0]?.caption).toBe('Shows key metrics at a glance.');
		expect(imported.id.gallery[0]?.caption).toBe('Menampilkan ringkasan utama secara langsung.');
	});
});
