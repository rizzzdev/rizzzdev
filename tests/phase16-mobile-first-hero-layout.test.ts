import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'bun:test';

const rootDir = resolve(import.meta.dir, '..');
const detailPagePath = resolve(rootDir, 'src/lib/components/organisms/detail-page.svelte');
const backHomeLinkPath = resolve(rootDir, 'src/lib/components/molecules/back-home-link.svelte');
const indexPagePath = resolve(rootDir, 'src/lib/components/organisms/index-page.svelte');

describe('Phase 16 (UI Phase 1) — Mobile-First Hero Order & Balanced With/Without Thumbnail Layout', () => {
	it('reduces excessive mobile top padding on DetailPage and BackHomeLink while scaling up on desktop', () => {
		const detailSource = readFileSync(detailPagePath, 'utf8');
		const backHomeSource = readFileSync(backHomeLinkPath, 'utf8');

		expect(detailSource).toContain('pt-24');
		expect(detailSource).toContain('lg:pt-34');
		expect(detailSource).not.toContain('class="min-h-svh pt-34 pb-24"');

		expect(backHomeSource).toContain('mb-6');
		expect(backHomeSource).toContain('lg:mb-12');
	});

	it('places hero text, summary, badges, and action links BEFORE the visual column in DOM order for mobile-first reading', () => {
		const detailSource = readFileSync(detailPagePath, 'utf8');
		const headerStart = detailSource.indexOf('<header');
		const headerEnd = detailSource.indexOf('</header>');
		expect(headerStart).toBeGreaterThan(-1);
		expect(headerEnd).toBeGreaterThan(headerStart);

		const headerBlock = detailSource.slice(headerStart, headerEnd);
		const titleIndex = headerBlock.indexOf('<h1');
		const summaryIndex = headerBlock.indexOf('taglineParagraphs');
		const badgesIndex = headerBlock.indexOf('<Badge>{project.year}</Badge>');
		const linksIndex = headerBlock.indexOf('project.links.demo');
		const thumbIndex = headerBlock.indexOf('path={headerThumbnail}');

		expect(titleIndex).toBeGreaterThan(-1);
		expect(summaryIndex).toBeGreaterThan(titleIndex);
		expect(badgesIndex).toBeGreaterThan(summaryIndex);
		expect(linksIndex).toBeGreaterThan(badgesIndex);
		expect(thumbIndex).toBeGreaterThan(linksIndex);
	});

	it('eliminates the unconstrained w-full header void when headerThumbnail is absent by balancing Projects in 7:5 grid and constraining non-project headers', () => {
		const detailSource = readFileSync(detailPagePath, 'utf8');
		const headerStart = detailSource.indexOf('<header');
		const headerEnd = detailSource.indexOf('</header>');
		const headerBlock = detailSource.slice(headerStart, headerEnd);

		expect(headerBlock).not.toContain(": 'w-full'");
		expect(headerBlock).toContain('max-w-3xl');
		expect(headerBlock).toContain('lg:grid-cols-12');
		expect(headerBlock).toContain('lg:col-span-7');
		expect(headerBlock).toContain('lg:col-span-5');
		// Thumbnail-less project fallback snapshot card in right column on desktop
		expect(headerBlock).toContain('Project Snapshot');
		expect(headerBlock).toContain('Ringkasan Proyek');
	});

	it('constrains IndexPage header width so headings and taglines stay aligned without thumbnails', () => {
		const indexSource = readFileSync(indexPagePath, 'utf8');
		const headerStart = indexSource.indexOf('<header');
		const headerEnd = indexSource.indexOf('</header>');
		const headerBlock = indexSource.slice(headerStart, headerEnd);

		expect(headerBlock).not.toContain('class="w-full"');
		expect(headerBlock).toContain('max-w-3xl');
	});
});
