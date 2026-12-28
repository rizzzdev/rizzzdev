import { describe, expect, it } from 'bun:test';
import { InMemoryPostAdapter } from '$lib/adapters/in-memory-post.adapter';
import { toIsoDate, formatDisplayDate, posts as fallbackPosts, site } from '$lib/data';
import {
	PostRepository,
	PostService,
	createPostSchema,
	extractPostFormInput,
	parsePostFaqJson
} from '$lib/modules/posts';
import { toFrontendPost } from '$lib/modules/shared';
import { buildRssFeedXml, featuredPosts } from '$lib/features/blog';

describe('Phase 1 — Blog Core Fixes & CMS Fields', () => {
	it('parses ISO dates, month-year strings, and rejects invalid dates in toIsoDate', () => {
		expect(toIsoDate('2026-12-28')).toBe('2026-12-28');
		expect(toIsoDate('Mar 2026')).toBe('2026-03-01');
		expect(toIsoDate('2025')).toBe('2025-01-01');
		expect(toIsoDate('2026-13-01')).toBe('');
		expect(toIsoDate('not-a-date')).toBe('');
	});

	it('formats ISO dates cleanly for EN and ID while preserving legacy display strings', () => {
		expect(formatDisplayDate('2026-03-05', 'en')).toContain('2026');
		expect(formatDisplayDate('2026-03-05', 'id')).toContain('2026');
		expect(formatDisplayDate('Mar 2026', 'en')).toBe('Mar 2026');
	});

	it('parses faq_json and related slugs cleanly from FormData', () => {
		const formData = new FormData();
		formData.set('lang', 'EN');
		formData.set('slug', 'zero-downtime-deploy');
		formData.set('title', 'Zero Downtime Deploy');
		formData.set('category', 'performance');
		formData.set('date', '2026-12-28');
		formData.set('excerpt', 'How to deploy safely');
		formData.set('body', 'Paragraph one.\n\n## Heading Two\n\nParagraph two.');
		formData.append('related', 'clean-architecture');
		formData.append('related', 'clean-architecture');
		formData.append('related', 'core-web-vitals');
		formData.set(
			'faq_json',
			JSON.stringify([
				{ value: 'Why zero downtime?', label: 'No dropped user requests.' },
				{ value: '', label: 'Should be ignored' }
			])
		);

		const parsedInput = extractPostFormInput(formData);
		const validation = createPostSchema.safeParse(parsedInput);

		expect(validation.success).toBe(true);
		if (validation.success) {
			expect(validation.data.body).toEqual(['Paragraph one.', '## Heading Two', 'Paragraph two.']);
			expect(validation.data.related).toEqual(['clean-architecture', 'core-web-vitals']);
			expect(validation.data.faq).toEqual([
				{ q: 'Why zero downtime?', a: 'No dropped user requests.' }
			]);
		}

		expect(parsePostFaqJson('invalid-json')).toEqual([]);
	});

	it('persists and maps faq and related fields through PostService and toFrontendPost', async () => {
		const postAdapter = new InMemoryPostAdapter();
		const postRepository = new PostRepository(postAdapter);
		const postService = new PostService(postRepository);

		const createdPost = await postService.createPost(
			{
				lang: 'EN',
				slug: 'phase1-test-post',
				title: 'Phase 1 Test Post',
				category: 'performance',
				date: '2026-12-28',
				excerpt: 'Testing FAQ and related persistence',
				body: ['First paragraph', '## Section', 'Second paragraph'],
				faq: [{ q: 'Does FAQ persist?', a: 'Yes, via PostService.' }],
				related: ['building-zero-latency-web-apps-with-bun-sveltekit']
			},
			'test-admin'
		);

		expect(createdPost.faq).toEqual([{ q: 'Does FAQ persist?', a: 'Yes, via PostService.' }]);
		expect(createdPost.related).toEqual(['building-zero-latency-web-apps-with-bun-sveltekit']);

		const frontendPost = toFrontendPost(createdPost);
		expect(frontendPost.faq).toEqual([{ q: 'Does FAQ persist?', a: 'Yes, via PostService.' }]);
		expect(frontendPost.related).toEqual(['building-zero-latency-web-apps-with-bun-sveltekit']);
	});

	it('limits homepage featuredPosts to 3 items', () => {
		const samplePosts = [
			...fallbackPosts,
			{ ...fallbackPosts[0], slug: 'extra-post-4', title: 'Extra 4' },
			{ ...fallbackPosts[0], slug: 'extra-post-5', title: 'Extra 5' }
		];
		expect(featuredPosts(samplePosts, 3).length).toBe(3);
		expect(featuredPosts(samplePosts, 0)).toEqual([]);
	});

	it('builds dynamic RSS feed XML with escaped characters and pubDate for ISO dates', () => {
		const rssXml = buildRssFeedXml(
			[
				{
					title: 'Fast & Clean <Code>',
					slug: 'fast-clean-code',
					excerpt: 'Using "Bun" & SvelteKit',
					date: '2026-12-28'
				}
			],
			site
		);

		expect(rssXml).toContain('<title>Fast &amp; Clean &lt;Code&gt;</title>');
		expect(rssXml).toContain('<description>Using &quot;Bun&quot; &amp; SvelteKit</description>');
		expect(rssXml).toContain('<pubDate>Mon, 28 Dec 2026 00:00:00 GMT</pubDate>');
		expect(rssXml).toContain(`${site.domain}/blog/fast-clean-code`);
	});
});
