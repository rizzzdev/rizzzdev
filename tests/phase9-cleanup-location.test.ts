import { describe, expect, it } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { site, siteId } from '$lib/data';
import { siteShared } from '$lib/data/site-shared';

const rootDir = resolve(import.meta.dir, '..');

describe('Phase 9 — Jakarta Route Cleanup & Location Consistency', () => {
	it('removes the unused Jakarta landing route and landing data files', () => {
		expect(existsSync(resolve(rootDir, 'src/routes/[[lang]]/jasa-pembuatan-website-jakarta'))).toBe(
			false
		);
		expect(existsSync(resolve(rootDir, 'src/lib/data/landing.ts'))).toBe(false);
		expect(existsSync(resolve(rootDir, 'src/lib/data/id-landing.ts'))).toBe(false);
	});

	it('excludes Jakarta landing route from sitemap STATIC_PATHS and data barrel exports', () => {
		const sitemapSource = readFileSync(
			resolve(rootDir, 'src/routes/sitemap.xml/+server.ts'),
			'utf8'
		);
		const dataIndexSource = readFileSync(resolve(rootDir, 'src/lib/data/index.ts'), 'utf8');

		expect(sitemapSource).not.toContain('jasa-pembuatan-website-jakarta');
		expect(dataIndexSource).not.toContain('landing');
		expect(dataIndexSource).not.toContain('idLanding');
	});

	it('keeps site location consistent around Semarang, Indonesia without Jakarta SEO targeting', () => {
		expect(siteShared.location).toBe('Semarang, Indonesia');
		expect(site.location).toBe('Semarang, Indonesia');
		expect(siteId.location).toBe('Semarang, Indonesia');
		expect(siteId.keywords.toLowerCase()).not.toContain('jakarta');
		expect(siteId.keywords.toLowerCase()).toContain('tutor coding web');
	});
});
