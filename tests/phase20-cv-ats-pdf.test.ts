import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { site, ui, uiId } from '$lib/data';
import {
	buildCvPrintPageCss,
	cvContactItems,
	cvContactLine,
	cvPeriod,
	cvRoleLine,
	cvSummaryHighlights,
	formatCvDownloadTimestamp
} from '$lib/features/cv';

describe('Phase 20 — PDF-Only ATS CV, 3-Second HR Scannability & Minimal Footer', () => {
	it('removes .txt download menu from CV page, features/cv, and bilingual UI copy', () => {
		const cvPageSource = readFileSync(resolve('src/routes/[[lang]]/cv/+page.svelte'), 'utf-8');
		const cvFeatureSource = readFileSync(resolve('src/lib/features/cv/index.ts'), 'utf-8');

		expect(cvPageSource).not.toContain('downloadTxt');
		expect(cvPageSource).not.toContain('cvDownloadTxt');
		expect(cvPageSource).not.toContain('.txt');
		expect(cvFeatureSource).not.toContain('cvTxt');
		expect('cvDownloadTxt' in ui).toBe(false);
		expect('cvDownloadTxt' in uiId).toBe(false);

		expect(ui.cvPrint).toBe('Download PDF');
		expect(uiId.cvPrint).toBe('Unduh PDF');
		expect(ui.cvPdfHint.toLowerCase()).toContain('pdf');
		expect(uiId.cvPdfHint.toLowerCase()).toContain('pdf');
	});

	it('structures contact items with clickable mailto/https hrefs and ATS-safe plain text', () => {
		const items = cvContactItems(site);
		const emailItem = items.find((item) => item.label === site.email);
		expect(emailItem?.href).toBe(`mailto:${site.email}`);

		const githubItem = items.find((item) => item.label.includes('github.com'));
		expect(githubItem?.href).toMatch(/^https:\/\//);

		const tiktokItem = items.find((item) => item.label.includes('tiktok.com/@rizzz.dev'));
		expect(tiktokItem?.href).toBe('https://www.tiktok.com/@rizzz.dev');

		const line = cvContactLine(site, ' · ');
		expect(line).toContain(site.location);
		expect(line).toContain(site.email);
		expect(line).toContain('tiktok.com/@rizzz.dev');
		expect(line).toContain('rizzz.dev');
	});

	it('builds top-third role headline, single-year period, and filters zero-value highlight stats', () => {
		expect(cvRoleLine('Fullstack Web Developer', '2+', 'Remote-First', 'en')).toBe(
			'Fullstack Web Developer · 2+ Years Experience · Remote-First'
		);
		expect(cvRoleLine('Fullstack Web Developer', '2+', 'Remote-First', 'id')).toBe(
			'Fullstack Web Developer · Pengalaman 2+ Tahun · Remote-First'
		);

		const filtered = cvSummaryHighlights([
			{ value: '2+', label: 'Years shipping' },
			{ value: '0', label: 'Projects delivered' },
			{ value: '98', label: 'Lighthouse score' }
		]);
		expect(filtered).toEqual(['2+ Years shipping', '98 Lighthouse score']);

		expect(
			cvPeriod([
				{
					slug: 'only-one',
					num: '01',
					title: 'Single',
					category: 'fullstack',
					year: '2026',
					summary: 'Summary',
					tags: [],
					problem: [],
					solution: [],
					kpis: [],
					stack: [],
					related: []
				}
			])
		).toBe('(2026)');
	});

	it('enforces single-column linear DOM, bulleted impact lists, anti-concatenation headers, and print breaks', () => {
		const cvPageSource = readFileSync(resolve('src/routes/[[lang]]/cv/+page.svelte'), 'utf-8');

		expect(cvPageSource).toContain('window.print()');
		expect(cvPageSource).toContain('class="cv-bullets"');
		expect(cvPageSource).toContain('<strong>{kpi.value}</strong>');
		expect(cvPageSource).toContain('break-after: avoid;');
		expect(cvPageSource).toContain('break-inside: avoid;');
		expect(cvPageSource).toContain('footer:not(.cv-footer)');
		expect(cvPageSource).not.toContain('<table');
	});

	it('keeps CV footer strictly to download timestamp and page number without portfolio branding', () => {
		const cvPageSource = readFileSync(resolve('src/routes/[[lang]]/cv/+page.svelte'), 'utf-8');

		expect('cvFooter' in ui).toBe(false);
		expect('cvFooter' in uiId).toBe(false);
		expect('cvUpdated' in ui).toBe(false);
		expect('cvUpdated' in uiId).toBe(false);
		expect(ui.cvDownloadedAt).toBe('Downloaded');
		expect(uiId.cvDownloadedAt).toBe('Diunduh');

		expect(cvPageSource).not.toContain('cvFooter');
		expect(cvPageSource).not.toContain('cvUpdated');
		expect(cvPageSource).toContain('await tick()');
		expect(cvPageSource).toContain('buildCvPrintPageCss');
		expect(cvPageSource).toContain('cv-footer-downloaded');
		expect(cvPageSource).toContain('cv-footer-page');
		expect(cvPageSource).toContain('@top-left');
		expect(cvPageSource).toContain('@top-center');
		expect(cvPageSource).toContain('@top-right');
		expect(cvPageSource).toContain('@bottom-right');
		expect(cvPageSource).toContain("counter(page) ' / ' counter(pages)");

		const sampleDate = new Date('2026-12-30T13:05:00');
		const formattedEn = formatCvDownloadTimestamp('en', sampleDate);
		const formattedId = formatCvDownloadTimestamp('id', sampleDate);
		expect(formattedEn).toContain('2026');
		expect(formattedEn).toMatch(/13[:.]05/);
		expect(formattedId).toContain('2026');
		expect(formattedId).toMatch(/13[:.]05/);

		const printCss = buildCvPrintPageCss(`Downloaded: ${formattedEn}`);
		expect(printCss).toContain('@top-left');
		expect(printCss).toContain('@top-center');
		expect(printCss).toContain('@top-right');
		expect(printCss).toContain('content: "";');
		expect(printCss).toContain('@bottom-left');
		expect(printCss).toContain(`Downloaded: ${formattedEn}`);
		expect(printCss).toContain('@bottom-right');
		expect(printCss).toContain('counter(page) " / " counter(pages)');
	});
});
