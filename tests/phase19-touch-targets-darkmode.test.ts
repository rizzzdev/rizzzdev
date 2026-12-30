import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'bun:test';

const rootDir = resolve(import.meta.dir, '..');
const backHomeLinkPath = resolve(rootDir, 'src/lib/components/molecules/back-home-link.svelte');
const detailPagePath = resolve(rootDir, 'src/lib/components/organisms/detail-page.svelte');
const workCardPath = resolve(rootDir, 'src/lib/components/molecules/work-card.svelte');
const appCssPath = resolve(rootDir, 'src/app.css');

describe('Phase 19 (UI Phase 4) — Mobile Touch Targets (WCAG 2.2) & Dark Mode Reading Comfort', () => {
	it('ensures BackHomeLink meets >= 44px touch target height (min-h-11) on mobile', () => {
		const backHomeSource = readFileSync(backHomeLinkPath, 'utf8');
		expect(backHomeSource).toContain('min-h-11');
		expect(backHomeSource).toContain('py-2');
	});

	it('ensures DetailPage hero action links (Live Demo & GitHub) have >= 44px touch targets and safe spacing', () => {
		const detailSource = readFileSync(detailPagePath, 'utf8');
		const headerBlock = detailSource.slice(
			detailSource.indexOf('<header'),
			detailSource.indexOf('</header>')
		);

		const minHeightMatches = headerBlock.match(/min-h-11/g) ?? [];
		expect(minHeightMatches.length).toBeGreaterThanOrEqual(2);
		expect(headerBlock).toContain('gap-x-6 gap-y-2');
	});

	it('ensures WorkCard action links have >= 44px touch targets and safe spacing', () => {
		const workCardSource = readFileSync(workCardPath, 'utf8');
		const minHeightMatches = workCardSource.match(/min-h-11/g) ?? [];

		expect(minHeightMatches.length).toBeGreaterThanOrEqual(2);
		expect(workCardSource).toContain('gap-x-6 gap-y-2');
	});

	it('upgrades dark mode surface elevation and uses text-ink-soft for long-form case study prose to reduce halation and improve outdoor legibility', () => {
		const cssSource = readFileSync(appCssPath, 'utf8');
		const detailSource = readFileSync(detailPagePath, 'utf8');

		// Avoid pure #000000 halation on dark theme base while keeping elevated card surface
		expect(cssSource).toContain('--bg: #09090b;');
		expect(cssSource).toContain('--surface: #111114;');

		// Hero summary and Problem/Solution paragraphs use text-ink-soft (#d4d4d8 dark / #52525b light)
		const proseMatches =
			detailSource.match(/class="leading-\[1\.65\] text-base text-ink-soft sm:text-body"/g) ?? [];
		expect(proseMatches.length).toBeGreaterThanOrEqual(3);
	});
});
