import { describe, expect, it } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { InMemoryAuditLogAdapter } from '$lib/adapters/in-memory-audit-log.adapter';
import { InMemoryProjectAdapter } from '$lib/adapters/in-memory-project.adapter';
import { InMemoryProjectCategoryAdapter } from '$lib/adapters/in-memory-project-category.adapter';
import { InMemoryTechStackAdapter } from '$lib/adapters/in-memory-tech-stack.adapter';
import type { Project } from '$lib/data';
import { filterAndPaginateProjects, selectedProjects } from '$lib/features/portfolio/projects';
import { AuditLogRepository, AuditLogService } from '$lib/modules/audit-logs';
import { ProjectCategoryRepository, ProjectCategoryService } from '$lib/modules/project-category';
import {
	ProjectRepository,
	ProjectService,
	importProjectDocument,
	importProjectDocumentSchema
} from '$lib/modules/projects';
import { TechStackRepository, TechStackService } from '$lib/modules/tech-stack';

const rootDir = resolve(import.meta.dir, '..');

function makeFrontendProject(
	overrides: Partial<Project> & { slug: string; title: string }
): Project {
	return {
		category: 'fullstack',
		year: '2026',
		summary: 'Summary',
		problem: 'Problem',
		solution: ['Solution'],
		kpis: [],
		features: [],
		stack: ['svelte'],
		links: {},
		related: [],
		selected: false,
		...overrides
	};
}

function createDeps(seedProjects = true) {
	const adapter = new InMemoryProjectAdapter();
	const projectService = new ProjectService(new ProjectRepository(adapter));
	const techStackService = new TechStackService(
		new TechStackRepository(new InMemoryTechStackAdapter())
	);
	const projectCategoryService = new ProjectCategoryService(
		new ProjectCategoryRepository(new InMemoryProjectCategoryAdapter())
	);
	const auditLogService = new AuditLogService(
		new AuditLogRepository(new InMemoryAuditLogAdapter())
	);

	if (!seedProjects) {
		// Clear seeded items directly via adapter array reset equivalent using softDelete bypass
		(adapter as unknown as { records: unknown[] }).records = [];
	}

	return {
		projectService,
		techStackService,
		projectCategoryService,
		auditLogService
	};
}

describe('Phase 21 — /projects Route, Homepage Section Parity & Selected Project Validation', () => {
	it('standardizes terminology to Project/Projects (EN) and Proyek (ID) across nav and copy', () => {
		const siteEn = readFileSync(resolve(rootDir, 'src/lib/data/site.ts'), 'utf8');
		const siteId = readFileSync(resolve(rootDir, 'src/lib/data/site-id.ts'), 'utf8');
		const copyEn = readFileSync(resolve(rootDir, 'src/lib/data/copy.ts'), 'utf8');
		const copyId = readFileSync(resolve(rootDir, 'src/lib/data/copy-id.ts'), 'utf8');

		expect(siteEn).toContain("{ id: 'projects', label: 'Projects' }");
		expect(siteId).toContain("{ id: 'projects', label: 'Proyek' }");
		expect(copyEn).toContain("eyebrowWork: '03 — Selected Projects'");
		expect(copyEn).toContain("workIndexEyebrow: 'Projects'");
		expect(copyId).toContain("eyebrowWork: '03 — Proyek Pilihan'");
		expect(copyId).toContain("workIndexEyebrow: 'Proyek'");
	});

	it('uses /projects and /projects/[slug] routes while removing /work and /works routes', () => {
		expect(existsSync(resolve(rootDir, 'src/routes/[[lang]]/projects/+page.svelte'))).toBe(true);
		expect(
			existsSync(resolve(rootDir, 'src/routes/[[lang]]/projects/[slug]/+page.svelte'))
		).toBe(true);
		expect(existsSync(resolve(rootDir, 'src/routes/[[lang]]/work'))).toBe(false);
		expect(existsSync(resolve(rootDir, 'src/routes/[[lang]]/works'))).toBe(false);

		const sitemapSource = readFileSync(
			resolve(rootDir, 'src/routes/sitemap.xml/+server.ts'),
			'utf8'
		);
		expect(sitemapSource).toContain("'/projects'");
		expect(sitemapSource).toContain("'/projects/'");
		expect(sitemapSource).not.toContain("'/work',");
		expect(sitemapSource).not.toContain("'/works'");

		const detailPageSource = readFileSync(
			resolve(rootDir, 'src/lib/components/organisms/detail-page.svelte'),
			'utf8'
		);
		expect(detailPageSource).toContain("langHref('/projects')");
	});

	it('unifies homepage Services, Projects, and Blogs sections with View All CTAs and matching grid classes', () => {
		const servicesSource = readFileSync(
			resolve(rootDir, 'src/lib/components/organisms/services-section.svelte'),
			'utf8'
		);
		const workSource = readFileSync(
			resolve(rootDir, 'src/lib/components/organisms/work-section.svelte'),
			'utf8'
		);
		const blogSource = readFileSync(
			resolve(rootDir, 'src/lib/components/organisms/blog-section.svelte'),
			'utf8'
		);

		expect(servicesSource).toContain('<section id="services" class="section">');
		expect(servicesSource).not.toContain('section-alt');
		expect(servicesSource).toContain("langHref('/services')");
		expect(servicesSource).toContain('content.ui.servicesAllServices');

		expect(workSource).toContain('<section id="projects" class="section">');
		expect(workSource).toContain("langHref('/projects')");
		expect(workSource).toContain('content.ui.workAllProjects');

		expect(blogSource).toContain('<section id="blog" class="section">');
		expect(blogSource).toContain("langHref('/blog')");
		expect(blogSource).toContain('content.ui.blogAllArticles');

		const sharedGrid = 'mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3';
		expect(servicesSource).toContain(sharedGrid);
		expect(workSource).toContain(sharedGrid);
		expect(blogSource).toContain(sharedGrid);
	});

	it('filters selectedProjects strictly without fallback and paginates /projects items', () => {
		const list = [
			makeFrontendProject({ slug: 'a', title: 'Alpha', category: 'fullstack', selected: false }),
			makeFrontendProject({
				slug: 'b',
				title: 'Beta',
				category: 'frontend',
				selected: true,
				stack: ['svelte', 'tailwind']
			}),
			makeFrontendProject({ slug: 'c', title: 'Gamma', category: 'fullstack', selected: false })
		];

		expect(selectedProjects(list).map((p) => p.slug)).toEqual(['b']);
		expect(selectedProjects([list[0], list[2]])).toEqual([]);

		const filtered = filterAndPaginateProjects(list, {
			category: 'all',
			query: 'tailwind',
			page: 1,
			pageSize: 9
		});
		expect(filtered.totalItems).toBe(1);
		expect(filtered.items[0]?.slug).toBe('b');
	});

	it('auto-selects first project per empty language and respects selected: false once a selected project exists', async () => {
		const { projectService } = createDeps(false);

		const firstEn = await projectService.createProject(
			{ lang: 'EN', slug: 'first-en', title: 'First EN', selected: false },
			'admin'
		);
		expect(firstEn.selected).toBe(true);

		const firstId = await projectService.createProject(
			{ lang: 'ID', slug: 'first-id', title: 'First ID', selected: false },
			'admin'
		);
		expect(firstId.selected).toBe(true);

		const secondEn = await projectService.createProject(
			{ lang: 'EN', slug: 'second-en', title: 'Second EN', selected: false },
			'admin'
		);
		expect(secondEn.selected).toBe(false);
	});

	it('enforces minimum 1 selected project per language on toggleSelected, updateProject, deleteProject, and deleteProjectsBulk', async () => {
		const { projectService } = createDeps(false);

		const en1 = await projectService.createProject(
			{ lang: 'EN', slug: 'en-1', title: 'EN 1', selected: true },
			'admin'
		);
		const en2 = await projectService.createProject(
			{ lang: 'EN', slug: 'en-2', title: 'EN 2', selected: false },
			'admin'
		);
		const id1 = await projectService.createProject(
			{ lang: 'ID', slug: 'id-1', title: 'ID 1', selected: true },
			'admin'
		);

		// Cannot unselect the only selected project in EN or ID independently
		await expect(projectService.toggleSelected(en1.id, 'admin')).rejects.toThrow(/EN/);
		await expect(projectService.toggleSelected(id1.id, 'admin')).rejects.toThrow(/ID/);
		await expect(
			projectService.updateProject(en1.id, { selected: false }, 'admin')
		).rejects.toThrow(/EN/);
		await expect(projectService.deleteProject(en1.id, 'admin')).rejects.toThrow(/EN/);
		await expect(projectService.deleteProjectsBulk([en1.id, en2.id], 'admin')).rejects.toThrow(
			/EN/
		);

		// Once en2 is also selected, en1 can be unselected or deleted
		await projectService.toggleSelected(en2.id, 'admin');
		const toggledEn1 = await projectService.toggleSelected(en1.id, 'admin');
		expect(toggledEn1.selected).toBe(false);

		// Bulk delete removing en1 (not selected) + id1 (last selected in ID) must still reject for ID
		await expect(projectService.deleteProjectsBulk([en1.id, id1.id], 'admin')).rejects.toThrow(
			/ID/
		);
		// en1 alone can be deleted cleanly
		const bulkResult = await projectService.deleteProjectsBulk([en1.id], 'admin');
		expect(bulkResult.deletedCount).toBe(1);
	});

	it('prevents upsert JSON import from removing the last selected project in EN or ID', async () => {
		const deps = createDeps(false);

		const doc = importProjectDocumentSchema.parse({
			slug: 'atomic-check',
			category: 'fullstack',
			year: '2026',
			selected: true,
			stack: ['svelte'],
			en: { title: 'Atomic EN' },
			id: { title: 'Atomic ID' }
		});

		const created = await importProjectDocument(deps, doc, {
			conflictMode: 'fail',
			preserveMedia: true,
			autoRegisterMasterData: true,
			actorId: 'admin'
		});
		expect(created.en.selected).toBe(true);
		expect(created.id.selected).toBe(true);

		// Add a second selected EN project only — ID still only has 1 selected
		await deps.projectService.createProject(
			{ lang: 'EN', slug: 'extra-en', title: 'Extra EN', selected: true },
			'admin'
		);

		const unselectDoc = importProjectDocumentSchema.parse({
			...doc,
			selected: false
		});

		await expect(
			importProjectDocument(deps, unselectDoc, {
				conflictMode: 'upsert',
				preserveMedia: true,
				autoRegisterMasterData: false,
				actorId: 'admin'
			})
		).rejects.toThrow(/ID/);

		// Ensure EN was NOT partially mutated when ID failed validation
		const enAfterFailedUpsert = await deps.projectService.getProjectById(created.en.id);
		expect(enAfterFailedUpsert.selected).toBe(true);
	});
});
