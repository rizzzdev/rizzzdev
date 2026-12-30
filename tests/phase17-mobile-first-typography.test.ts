import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'bun:test';

const rootDir = resolve(import.meta.dir, '..');
const appCssPath = resolve(rootDir, 'src/app.css');
const detailPagePath = resolve(rootDir, 'src/lib/components/organisms/detail-page.svelte');
const detailCtaPath = resolve(rootDir, 'src/lib/components/molecules/detail-cta.svelte');
const featureRowPath = resolve(rootDir, 'src/lib/components/molecules/feature-row.svelte');

describe('Phase 17 (UI Phase 2) — Mobile-First Typography, Measure (CPL) & Responsive Card Padding', () => {
	it('scales detail H1 title smoothly from ~30px on mobile instead of forcing 40px minimum', () => {
		const cssSource = readFileSync(appCssPath, 'utf8');
		expect(cssSource).toContain('--text-detail: clamp(30px, 5.5vw, 68px);');
		expect(cssSource).not.toContain('--text-detail: clamp(40px, 6vw, 72px);');
	});

	it('constrains hero summary, Problem, and Solution prose to 65ch measure and left-alignment (no text-justify)', () => {
		const detailSource = readFileSync(detailPagePath, 'utf8');
		const cssSource = readFileSync(appCssPath, 'utf8');

		// 65ch measure on hero summary and Problem/Solution sections
		const chMatches = detailSource.match(/max-w-\[65ch\]/g) ?? [];
		expect(chMatches.length).toBeGreaterThanOrEqual(3);

		// Never force full justification on web/Indonesian prose (WCAG 1.4.8)
		expect(detailSource).not.toContain('text-justify');
		expect(cssSource).not.toContain('text-align: justify');
	});

	it('unifies Problem & Solution body scale with hero summary (16px/1.65 mobile -> text-body desktop) and WCAG paragraph spacing', () => {
		const detailSource = readFileSync(detailPagePath, 'utf8');

		const problemSectionStart = detailSource.indexOf('content.ui.detailProblem');
		const featuresStart = detailSource.indexOf('{#if sectionTitle}');
		expect(problemSectionStart).toBeGreaterThan(-1);
		expect(featuresStart).toBeGreaterThan(problemSectionStart);

		const problemSolutionBlock = detailSource.slice(problemSectionStart, featuresStart);
		expect(problemSolutionBlock).toContain('leading-[1.65] text-base');
		expect(problemSolutionBlock).toContain('sm:text-body');
		expect(problemSolutionBlock).toContain('gap-4 sm:gap-5');

		// Hero summary also uses matching responsive body size and paragraph spacing
		const headerBlock = detailSource.slice(
			detailSource.indexOf('<header'),
			detailSource.indexOf('</header>')
		);
		expect(headerBlock).toContain('leading-[1.65] text-base');
		expect(headerBlock).toContain('sm:text-body');
		expect(headerBlock).toContain('gap-4 sm:gap-5');
	});

	it('uses mobile-first card padding (p-5 on mobile -> p-8 on lg+) instead of cramped p-8/p-12 on 360px screens', () => {
		const detailSource = readFileSync(detailPagePath, 'utf8');
		const ctaSource = readFileSync(detailCtaPath, 'utf8');
		const featureSource = readFileSync(featureRowPath, 'utf8');

		expect(detailSource).toContain(
			"const panelCardClass = 'card flex flex-col gap-5 p-5 sm:gap-6 sm:p-6 lg:p-8'"
		);
		expect(detailSource).not.toContain('class="card p-8"');
		expect(detailSource).toContain('p-5 sm:p-6 lg:p-8');

		expect(ctaSource).toContain('p-6');
		expect(ctaSource).toContain('sm:p-8');
		expect(ctaSource).toContain('lg:p-12');
		expect(ctaSource).not.toContain(' p-12 ');

		expect(featureSource).toContain('p-5');
		expect(featureSource).toContain('sm:p-6');
	});
});
