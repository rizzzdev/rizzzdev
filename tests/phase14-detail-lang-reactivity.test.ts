import { describe, expect, it } from 'bun:test';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { otherLanguageHrefFor } from '$lib/features/navigation/navigation';

const rootDir = resolve(import.meta.dir, '..');

describe('Phase 14 — Detail Route Language Switching Reactivity (Services, Projects, Blog)', () => {
	const detailRoutes = [
		{ dir: 'src/routes/[[lang]]/services/[slug]', key: 'service', list: 'services' },
		{ dir: 'src/routes/[[lang]]/projects/[slug]', key: 'project', list: 'projects' },
		{ dir: 'src/routes/[[lang]]/blog/[slug]', key: 'post', list: 'posts' }
	] as const;

	it('provides reactive +page.ts loaders calling await parent() for services, work, and blog detail routes', () => {
		for (const route of detailRoutes) {
			const loaderPath = resolve(rootDir, route.dir, '+page.ts');
			expect(existsSync(loaderPath)).toBe(true);

			const loaderSource = readFileSync(loaderPath, 'utf8');
			expect(loaderSource).toContain('await parent()');
			expect(loaderSource).toContain(`content.${route.list}.find`);
			expect(loaderSource).toContain('error(404');
			expect(loaderSource).toContain(`return { ${route.key} }`);
		}
	});

	it('uses $derived in +page.svelte instead of stale non-reactive const lookups', () => {
		for (const route of detailRoutes) {
			const pagePath = resolve(rootDir, route.dir, '+page.svelte');
			const pageSource = readFileSync(pagePath, 'utf8');

			expect(pageSource).toContain(`const ${route.key} = $derived(`);
			expect(pageSource).toContain(`data.${route.key}`);
			expect(pageSource).not.toMatch(
				new RegExp(`const\\s+${route.key}\\s*=\\s*content\\.${route.list}\\.find`)
			);
		}
	});

	it('builds symmetrical EN <-> ID sibling URLs for detail pages', () => {
		expect(otherLanguageHrefFor('/services/custom-web-applications')).toBe(
			'/id/services/custom-web-applications'
		);
		expect(otherLanguageHrefFor('/id/services/custom-web-applications')).toBe(
			'/services/custom-web-applications'
		);

		expect(otherLanguageHrefFor('/projects/aurora-pos')).toBe('/id/projects/aurora-pos');
		expect(otherLanguageHrefFor('/id/projects/aurora-pos')).toBe('/projects/aurora-pos');

		expect(otherLanguageHrefFor('/blog/core-web-vitals-conversion-rate')).toBe(
			'/id/blog/core-web-vitals-conversion-rate'
		);
		expect(otherLanguageHrefFor('/id/blog/core-web-vitals-conversion-rate')).toBe(
			'/blog/core-web-vitals-conversion-rate'
		);
	});

	it('renders ResultRow (Outcomes & KPIs) as a wrapping vertical stack without shrink-0 overflow', () => {
		const resultRowSource = readFileSync(
			resolve(rootDir, 'src/lib/components/molecules/result-row.svelte'),
			'utf8'
		);

		expect(resultRowSource).toContain('flex-col');
		expect(resultRowSource).toContain('min-w-0');
		expect(resultRowSource).toContain('break-words');
		expect(resultRowSource).not.toContain('shrink-0');
		expect(resultRowSource).not.toContain('whitespace-nowrap');
	});
});
