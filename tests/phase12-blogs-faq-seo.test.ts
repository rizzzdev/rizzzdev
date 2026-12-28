import { describe, expect, it } from 'bun:test';
import { posts, postsId, postCategories, toIsoDate } from '$lib/data';
import { extractBlogOutline, parseBlogBlocks } from '$lib/features/blog';

describe('Phase 12 — Eight Credible & Persuasive Blogs (Zero Redundant FAQ)', () => {
	const validCategories = new Set(postCategories.map((c) => c.slug));
	const validPostSlugs = new Set(posts.map((p) => p.slug));

	it('defines 8 matching EN and ID posts with valid ISO dates and categories', () => {
		expect(posts).toHaveLength(8);
		expect(postsId).toHaveLength(8);
		expect(posts.map((p) => p.slug)).toEqual(postsId.map((p) => p.slug));

		for (const collection of [posts, postsId]) {
			for (const post of collection) {
				expect(validCategories.has(post.category)).toBe(true);
				expect(toIsoDate(post.date)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
				for (const relatedSlug of post.related) {
					expect(validPostSlugs.has(relatedSlug)).toBe(true);
					expect(relatedSlug).not.toBe(post.slug);
				}
			}
		}
	});

	it('ensures every postCategory has at least 1 published post (zero empty blog filter tabs)', () => {
		for (const category of postCategories) {
			expect(posts.some((p) => p.category === category.slug)).toBe(true);
			expect(postsId.some((p) => p.category === category.slug)).toBe(true);
		}
	});

	it('prevents FAQ redundancy by forbidding ## FAQ in post.body and storing 3 FAQs exclusively in post.faq', () => {
		for (const collection of [posts, postsId]) {
			for (const post of collection) {
				const outline = extractBlogOutline(post.body);
				const blocks = parseBlogBlocks(post.body);

				// No FAQ heading in body or TOC outline
				const hasFaqHeading = outline.some((heading) =>
					/faq|frequently asked|pertanyaan umum/i.test(heading.label)
				);
				expect(hasFaqHeading).toBe(false);
				expect(post.body.some((p) => /^#{1,3}\s*(faq|pertanyaan umum)/i.test(p.trim()))).toBe(
					false
				);

				// Must still have structured headings and list blocks
				expect(outline.length).toBeGreaterThanOrEqual(1);
				expect(blocks.some((b) => b.type === 'list')).toBe(true);

				// Exclusive FAQ array has 3 concrete Q&A items
				expect(post.faq?.length).toBe(3);
				for (const item of post.faq ?? []) {
					expect(item.q.trim().length).toBeGreaterThan(10);
					expect(item.a.trim().length).toBeGreaterThan(20);
				}
			}
		}
	});

	it('embeds persuasive discovery call CTAs and internal service links without fixed price menus', () => {
		for (const collection of [posts, postsId]) {
			for (const post of collection) {
				const fullBody = post.body.join(' ');
				expect(fullBody.toLowerCase()).toContain('discovery call');
				expect(fullBody).toContain('/services/');
				expect(fullBody).toContain('#contact');
				expect(fullBody).not.toMatch(/rp\s?\d|usd\s?\d|\$\d+/i);
			}
		}
	});
});
