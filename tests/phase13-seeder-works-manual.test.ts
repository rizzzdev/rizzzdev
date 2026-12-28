import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
	projects,
	projectsId,
	services,
	servicesId,
	posts,
	postsId,
	site,
	siteId
} from '$lib/data';
import { resolveAboutStats } from '$lib/features/portfolio/stats';
import { InMemoryServiceAdapter } from '$lib/adapters/in-memory-service.adapter';
import { InMemoryPostAdapter } from '$lib/adapters/in-memory-post.adapter';
import { ServiceRepository, ServiceService } from '$lib/modules/services';
import { PostRepository, PostService, createPostSchema } from '$lib/modules/posts';
import { toFrontendPost, toFrontendService } from '$lib/modules/shared';

const rootDir = resolve(import.meta.dir, '..');

describe('Phase 13 — Hardened Seeder, Manual Works & Dynamic Stats', () => {
	it('keeps static Works fallbacks empty so manual CMS works are never polluted by dummies', () => {
		expect(projects).toEqual([]);
		expect(projectsId).toEqual([]);
	});

	it('resolves About project statistics dynamically from live DB count', () => {
		const statsWhenEmpty = resolveAboutStats(site.stats, 0);
		expect(statsWhenEmpty.map((s) => s.label)).toEqual(['Years shipping', 'Lighthouse score']);

		const statsWhenPopulated = resolveAboutStats(site.stats, 4);
		expect(statsWhenPopulated).toEqual([
			{ value: site.stats[0].value, label: 'Years shipping' },
			{ value: '4', label: 'Projects delivered' },
			{ value: '98', label: 'Lighthouse score' }
		]);

		const idStatsWhenEmpty = resolveAboutStats(siteId.stats, 0);
		expect(idStatsWhenEmpty.map((s) => s.label)).toEqual([
			'Tahun berpengalaman',
			'Skor Lighthouse'
		]);

		const idStatsWhenPopulated = resolveAboutStats(siteId.stats, 3);
		expect(idStatsWhenPopulated.find((s) => s.label === 'Proyek selesai')?.value).toBe('3');
	});

	it('hardens prisma/seed.ts: preserves User passwordHash on update, skips Works by default, and uses master.ts as single source', () => {
		const seedSource = readFileSync(resolve(rootDir, 'prisma/seed.ts'), 'utf8');

		// User update must not overwrite passwordHash
		const userUpsertMatches = seedSource.match(/prisma\.user\.upsert\(\{[\s\S]*?\}\);/g) ?? [];
		expect(userUpsertMatches).toHaveLength(2);
		for (const block of userUpsertMatches) {
			const updateMatch = block.match(/update:\s*\{[\s\S]*?\}/);
			expect(updateMatch).not.toBeNull();
			expect(updateMatch![0]).not.toContain('passwordHash');
		}

		// Projects guarded behind SEED_SAMPLE_PROJECTS
		expect(seedSource).toContain("process.env.SEED_SAMPLE_PROJECTS === 'true'");

		// No legacy inline hacks remain
		expect(seedSource).not.toContain('supplementalTechStacks');
		expect(seedSource).not.toContain('web-design');
		expect(seedSource).not.toContain('post-01-en');
		expect(seedSource).not.toContain('proj-01-en');

		// Obsolete seed cleanup uses createdBy: 'seed' guard
		expect(seedSource).toContain("createdBy: 'seed'");
		expect(seedSource).toContain('notIn:');
	});

	it('persists and round-trips all 6 services and 8 posts (EN + ID) cleanly via Services & Posts modules', async () => {
		const serviceSvc = new ServiceService(new ServiceRepository(new InMemoryServiceAdapter()));
		const postSvc = new PostService(new PostRepository(new InMemoryPostAdapter()));

		// Clear pre-populated in-memory fixtures so test starts from an empty store
		for (const lang of ['EN', 'ID'] as const) {
			for (const existing of await serviceSvc.listActiveServices(lang)) {
				await serviceSvc.deleteService(existing.id, 'test-reset');
			}
			for (const existing of await postSvc.listPublishedPosts(lang)) {
				await postSvc.deletePost(existing.id, 'test-reset');
			}
		}

		for (const [index, srv] of services.entries()) {
			await serviceSvc.createService(
				{
					lang: 'EN',
					slug: srv.slug,
					sortOrder: index + 1,
					num: srv.num,
					title: srv.title,
					tagline: srv.tagline,
					blurb: srv.blurb,
					tags: srv.tags,
					intro: srv.intro,
					features: srv.features,
					deliverables: srv.deliverables,
					stack: srv.stack,
					outcomes: srv.outcomes,
					related: srv.related,
					thumbnailUrl: ''
				},
				'seed'
			);
		}
		for (const [index, srv] of servicesId.entries()) {
			await serviceSvc.createService(
				{
					lang: 'ID',
					slug: srv.slug,
					sortOrder: index + 1,
					num: srv.num,
					title: srv.title,
					tagline: srv.tagline,
					blurb: srv.blurb,
					tags: srv.tags,
					intro: srv.intro,
					features: srv.features,
					deliverables: srv.deliverables,
					stack: srv.stack,
					outcomes: srv.outcomes,
					related: srv.related,
					thumbnailUrl: ''
				},
				'seed'
			);
		}

		for (const [index, post] of posts.entries()) {
			await postSvc.createPost(
				createPostSchema.parse({
					lang: 'EN',
					slug: post.slug,
					sortOrder: index + 1,
					status: 'PUBLISHED',
					category: post.category,
					date: post.date,
					title: post.title,
					excerpt: post.excerpt,
					body: post.body,
					faq: post.faq ?? [],
					related: post.related,
					thumbnailUrl: ''
				}),
				'seed'
			);
		}
		for (const [index, post] of postsId.entries()) {
			await postSvc.createPost(
				createPostSchema.parse({
					lang: 'ID',
					slug: post.slug,
					sortOrder: index + 1,
					status: 'PUBLISHED',
					category: post.category,
					date: post.date,
					title: post.title,
					excerpt: post.excerpt,
					body: post.body,
					faq: post.faq ?? [],
					related: post.related,
					thumbnailUrl: ''
				}),
				'seed'
			);
		}

		const persistedEnServices = (await serviceSvc.listActiveServices('EN')).map(toFrontendService);
		const persistedIdServices = (await serviceSvc.listActiveServices('ID')).map(toFrontendService);
		const persistedEnPosts = (await postSvc.listPublishedPosts('EN')).map(toFrontendPost);
		const persistedIdPosts = (await postSvc.listPublishedPosts('ID')).map(toFrontendPost);

		expect(persistedEnServices).toHaveLength(6);
		expect(persistedIdServices).toHaveLength(6);
		expect(persistedEnPosts).toHaveLength(8);
		expect(persistedIdPosts).toHaveLength(8);

		for (const expectedService of services) {
			const match = persistedEnServices.find(
				(s) => s.slug === expectedService.slug && s.title === expectedService.title
			);
			expect(match).toBeDefined();
			expect(match?.outcomes).toEqual(expectedService.outcomes);
			expect(match?.deliverables).toEqual(expectedService.deliverables);
			expect(match?.stack).toEqual(expectedService.stack);
		}
		for (const expectedService of servicesId) {
			const match = persistedIdServices.find(
				(s) => s.slug === expectedService.slug && s.title === expectedService.title
			);
			expect(match).toBeDefined();
			expect(match?.outcomes).toEqual(expectedService.outcomes);
		}
		for (const expectedPost of posts) {
			const match = persistedEnPosts.find(
				(p) => p.slug === expectedPost.slug && p.title === expectedPost.title
			);
			expect(match).toBeDefined();
			expect(match?.faq).toEqual(expectedPost.faq);
			expect(match?.related).toEqual(expectedPost.related);
		}
		for (const expectedPost of postsId) {
			const match = persistedIdPosts.find(
				(p) => p.slug === expectedPost.slug && p.title === expectedPost.title
			);
			expect(match).toBeDefined();
			expect(match?.faq).toEqual(expectedPost.faq);
		}
	});
});
