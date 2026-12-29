import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'bun:test';
import { ui as uiEn, uiId } from '$lib/data';
import {
	clampSlideIndex,
	formatSlideCounter,
	resolveDetailOgImage,
	stepSlideIndex
} from '$lib/features/portfolio/gallery';

describe('Phase 4 — Documentation Carousel Helpers, Bilingual UI & SEO OG Images', () => {
	it('clamps, cycles, and formats carousel slide counters cleanly', () => {
		expect(clampSlideIndex(-2, 4)).toBe(0);
		expect(clampSlideIndex(10, 4)).toBe(3);
		expect(clampSlideIndex(0, 0)).toBe(0);

		expect(stepSlideIndex(0, -1, 4)).toBe(3);
		expect(stepSlideIndex(3, 1, 4)).toBe(0);
		expect(stepSlideIndex(1, 1, 4)).toBe(2);

		expect(formatSlideCounter(0, 5)).toBe('01 / 05');
		expect(formatSlideCounter(4, 5)).toBe('05 / 05');
		expect(formatSlideCounter(0, 0)).toBe('00 / 00');
	});

	it('resolves OG image from thumbnail first, then first gallery slide, then fallback og-image.jpg', () => {
		expect(
			resolveDetailOgImage('https://rizzz.dev', '/uploads/cover.webp', [
				{ url: '/uploads/slide-1.webp', alt: 'Slide 1', caption: 'First' }
			])
		).toBe('https://rizzz.dev/uploads/cover.webp');

		expect(
			resolveDetailOgImage('https://rizzz.dev/', '', [
				{ url: '/uploads/slide-1.webp', alt: 'Slide 1', caption: 'First' }
			])
		).toBe('https://rizzz.dev/uploads/slide-1.webp');

		expect(resolveDetailOgImage('https://rizzz.dev', '', [])).toBe('https://rizzz.dev/og-image.jpg');
	});

	it('provides complete EN and ID bilingual labels for Documentation Carousel & Lightbox', () => {
		expect(uiEn.detailDocumentation).toBe('Project Documentation');
		expect(uiId.detailDocumentation).toBe('Dokumentasi Proyek');
		expect(uiEn.detailServiceDocumentation.length).toBeGreaterThan(0);
		expect(uiId.detailServiceDocumentation.length).toBeGreaterThan(0);
		expect(uiEn.detailViewCarousel).toBeTruthy();
		expect(uiId.detailViewGrid).toBeTruthy();
		expect(uiEn.detailExpandImage).toBeTruthy();
		expect(uiId.detailCloseLightbox).toBeTruthy();
	});

	it('places DocumentationCarousel after main content blocks and before DetailCta in DetailPage', () => {
		const detailPageSource = readFileSync(
			resolve('src/lib/components/organisms/detail-page.svelte'),
			'utf-8'
		);

		const problemIndex = detailPageSource.indexOf('content.ui.detailProblem');
		const kpisIndex = detailPageSource.indexOf('content.ui.detailKpis');
		const carouselIndex = detailPageSource.indexOf('<DocumentationCarousel');
		const ctaIndex = detailPageSource.indexOf('<DetailCta />');

		expect(problemIndex).toBeGreaterThan(-1);
		expect(kpisIndex).toBeGreaterThan(problemIndex);
		expect(carouselIndex).toBeGreaterThan(kpisIndex);
		expect(ctaIndex).toBeGreaterThan(carouselIndex);
	});
});
