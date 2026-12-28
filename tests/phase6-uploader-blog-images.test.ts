import { describe, expect, it } from 'bun:test';
import {
	buildMarkdownImageSnippet,
	extractMarkdownImages,
	isSafeMarkdownImageSrc,
	parseBlogBlocks
} from '$lib/features/blog';
import {
	calculateCompressionSavingsPercent,
	formatBytesReadable
} from '$lib/features/media';
import {
	extractFirstMarkdownImageUrl,
	resolvePrimaryThumbnail,
	type Post,
	type Project,
	type Service
} from '$lib/data';

describe('Phase 2 & Remediation — Uploader Helpers, Blog Markdown Images & Primary Thumbnail Fallback', () => {
	it('formats byte sizes and calculates WebP compression savings accurately', () => {
		expect(formatBytesReadable(0)).toBe('0 B');
		expect(formatBytesReadable(512)).toBe('512 B');
		expect(formatBytesReadable(2048)).toBe('2.0 KB');
		expect(formatBytesReadable(1572864)).toBe('1.50 MB');

		expect(calculateCompressionSavingsPercent(1_000_000, 200_000)).toBe(80);
		expect(calculateCompressionSavingsPercent(100_000, 120_000)).toBe(0);
	});

	it('parses markdown image blocks with optional captions, extracts gallery for Lightbox, and rejects unsafe schemes', () => {
		expect(isSafeMarkdownImageSrc('/uploads/hero.webp')).toBe(true);
		expect(isSafeMarkdownImageSrc('https://cdn.example.com/chart.webp')).toBe(true);
		expect(isSafeMarkdownImageSrc('javascript:alert(1)')).toBe(false);
		expect(isSafeMarkdownImageSrc('data:text/html,<script>alert(1)</script>')).toBe(false);
		expect(isSafeMarkdownImageSrc('#section')).toBe(false);

		const rawParagraphs = [
			'## Architecture Diagram',
			'![Checkout flow diagram](/uploads/1234-checkout.webp "Alur checkout end-to-end")',
			'![Simple cover](https://example.com/cover.webp)',
			'![XSS attempt](javascript:alert(1))'
		];

		const blocks = parseBlogBlocks(rawParagraphs);
		expect(blocks).toHaveLength(4);
		expect(blocks[1]).toEqual({
			type: 'image',
			src: '/uploads/1234-checkout.webp',
			alt: 'Checkout flow diagram',
			caption: 'Alur checkout end-to-end'
		});
		expect(blocks[2]).toEqual({
			type: 'image',
			src: 'https://example.com/cover.webp',
			alt: 'Simple cover',
			caption: ''
		});
		expect(blocks[3]?.type).toBe('paragraph');

		const extractedImages = extractMarkdownImages(rawParagraphs);
		expect(extractedImages).toEqual([
			{
				url: '/uploads/1234-checkout.webp',
				alt: 'Checkout flow diagram',
				caption: 'Alur checkout end-to-end'
			},
			{
				url: 'https://example.com/cover.webp',
				alt: 'Simple cover',
				caption: ''
			}
		]);
	});

	it('builds clean markdown image snippets from Media Library selections', () => {
		expect(
			buildMarkdownImageSnippet('/uploads/arch.webp', 'System\nArchitecture', 'Diagram "v2"')
		).toBe('![System Architecture](/uploads/arch.webp "Diagram v2")');

		expect(buildMarkdownImageSnippet('/uploads/plain.webp', '')).toBe(
			'![Article image](/uploads/plain.webp)'
		);
	});

	it('resolves primary thumbnail consistently across Services, Works, and Blogs including fallbacks', () => {
		const serviceWithGalleryOnly: Service = {
			slug: 'web-apps',
			num: '01',
			title: 'Web Apps',
			tagline: '',
			blurb: '',
			tags: [],
			intro: [],
			features: [],
			deliverables: [],
			stack: [],
			outcomes: [],
			related: [],
			gallery: [{ url: '/uploads/srv-first.webp', alt: 'First', caption: 'Cap' }]
		};
		expect(resolvePrimaryThumbnail(serviceWithGalleryOnly)).toBe('/uploads/srv-first.webp');

		const projectWithCoverAndGallery: Project = {
			slug: 'aurora',
			category: 'fullstack',
			year: '2026',
			title: 'Aurora',
			summary: '',
			problem: '',
			solution: [],
			kpis: [],
			features: [],
			stack: [],
			links: { demo: '', github: '' },
			related: [],
			thumbnail: '/uploads/explicit-cover.webp',
			gallery: [{ url: '/uploads/gallery-1.webp', alt: 'G1', caption: 'G1' }]
		};
		expect(resolvePrimaryThumbnail(projectWithCoverAndGallery)).toBe('/uploads/explicit-cover.webp');

		const postWithInlineImageOnly: Post = {
			slug: 'perf-post',
			category: 'performance',
			date: '2026-12-28',
			title: 'Perf Post',
			excerpt: '',
			body: [
				'Intro paragraph',
				'![Unsafe](javascript:alert(1))',
				'![Perf Chart](/uploads/perf-chart.webp "Chart")'
			],
			related: []
		};
		expect(extractFirstMarkdownImageUrl(postWithInlineImageOnly.body)).toBe(
			'/uploads/perf-chart.webp'
		);
		expect(resolvePrimaryThumbnail(postWithInlineImageOnly)).toBe('/uploads/perf-chart.webp');
	});
});
