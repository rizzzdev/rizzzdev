import { describe, expect, it } from 'bun:test';
import { techStacks, postCategories, projectCategories } from '$lib/data';
import { cvSkillGroups } from '$lib/features/cv';

describe('Phase 10 — Master Data Single Source of Truth & CV Alignment', () => {
	it('keeps unique slugs and non-empty names across techStacks, postCategories, and projectCategories', () => {
		const checkUnique = (items: { slug: string; name: string }[]) => {
			const slugs = items.map((item) => item.slug);
			expect(new Set(slugs).size).toBe(slugs.length);
			for (const item of items) {
				expect(item.slug.trim().length).toBeGreaterThan(0);
				expect(item.name.trim().length).toBeGreaterThan(0);
			}
		};

		checkUnique(techStacks);
		checkUnique(postCategories);
		checkUnique(projectCategories);
	});

	it('includes required modern web & student mentoring tech stacks with proper CV skill grouping', () => {
		const slugs = techStacks.map((item) => item.slug);
		for (const required of [
			'svelte',
			'bun',
			'typescript',
			'playwright',
			'git',
			'midtrans',
			'nginx'
		]) {
			expect(slugs).toContain(required);
		}

		const grouped = cvSkillGroups(techStacks);
		const byKey = new Map(grouped.map((group) => [group.key, group.names]));

		expect(byKey.get('languages')).toContain('Bun');
		expect(byKey.get('languages')).toContain('TypeScript');
		expect(byKey.get('frontend')).toContain('Svelte 5 / SvelteKit');
		expect(byKey.get('frontend')).toContain('Playwright');
		expect(byKey.get('cloud')).toContain('Git & GitHub');
		expect(byKey.get('cloud')).toContain('Nginx');
		expect(byKey.get('integrations')).toContain('Midtrans');
	});

	it('defines the 5 active postCategories and 4 clean projectCategories for manual Works', () => {
		expect(postCategories.map((c) => c.slug)).toEqual([
			'business-strategy',
			'architecture',
			'performance',
			'frontend',
			'mentoring'
		]);

		expect(projectCategories.map((c) => c.slug)).toEqual([
			'fullstack',
			'frontend',
			'architecture',
			'mentoring'
		]);
	});
});
