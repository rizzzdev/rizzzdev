import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'bun:test';

const rootDir = resolve(import.meta.dir, '..');
const thumbPath = resolve(rootDir, 'src/lib/components/molecules/thumb.svelte');
const detailPagePath = resolve(rootDir, 'src/lib/components/organisms/detail-page.svelte');
const relatedCardPath = resolve(rootDir, 'src/lib/components/molecules/related-card.svelte');
const workCardPath = resolve(rootDir, 'src/lib/components/molecules/work-card.svelte');

describe('Phase 18 (UI Phase 3) — Thumbnail LCP Loading, Non-Cropping Hero Fit & Uniform Card Fallback', () => {
	it('adds eager LCP loading and configurable object-fit (cover/contain) to Thumb component', () => {
		const thumbSource = readFileSync(thumbPath, 'utf8');

		expect(thumbSource).toContain('eager?: boolean');
		expect(thumbSource).toContain("fit?: 'cover' | 'contain'");
		expect(thumbSource).toContain("loading={eager ? 'eager' : 'lazy'}");
		expect(thumbSource).toContain("fetchpriority={eager ? 'high' : undefined}");
		expect(thumbSource).toContain('object-contain');
		expect(thumbSource).toContain('object-cover');
	});

	it('renders DetailPage hero Thumb with eager loading and object-contain so text/diagrams are never cropped', () => {
		const detailSource = readFileSync(detailPagePath, 'utf8');
		const thumbCallMatch = detailSource.match(/<Thumb[\s\S]*?path=\{headerThumbnail\}[\s\S]*?\/>/);

		expect(thumbCallMatch).not.toBeNull();
		const thumbCall = thumbCallMatch![0];
		expect(thumbCall).toContain('eager');
		expect(thumbCall).toContain('fit="contain"');
	});

	it('always renders an aspect-art Thumb header (with fallback) and mobile-first padding on RelatedCard so grid rows align uniformly', () => {
		const relatedSource = readFileSync(relatedCardPath, 'utf8');

		expect(relatedSource).not.toContain('{#if thumbnail}');
		expect(relatedSource).toContain('aspect-art');
		expect(relatedSource).toContain('<Thumb path={thumbnail} {title} meta={badge ?? num}');
		expect(relatedSource).toContain('p-5 sm:p-6 lg:p-8');
		expect(relatedSource).toContain('-mx-5 -mt-5');
	});

	it('uses comfortable mobile card padding on WorkCard body', () => {
		const workCardSource = readFileSync(workCardPath, 'utf8');
		expect(workCardSource).toContain('p-5 sm:p-6');
	});
});
