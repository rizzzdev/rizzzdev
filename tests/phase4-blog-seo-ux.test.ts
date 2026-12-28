import { describe, expect, it } from 'bun:test';
import { posts as englishSeedPosts, postsId as indonesianSeedPosts } from '$lib/data';
import {
	buildBreadcrumbSchema,
	estimateReadingMinutes,
	extractBlogOutline,
	findAdjacentPosts,
	parseBlogBlocks
} from '$lib/features/blog';

describe('Phase 4 — Blog SEO Breadcrumbs, Adjacent Navigation & Seed Integrity', () => {
	it('builds a valid 3-level BreadcrumbList schema pointing item 2 to index route', () => {
		const schema = buildBreadcrumbSchema({
			domain: 'https://rizzz.dev',
			indexLabel: 'Web Development Blog',
			indexPath: '/id/blog',
			detailTitle: 'Core Web Vitals',
			detailPath: '/id/blog/core-web-vitals'
		});

		expect(schema.itemListElement).toEqual([
			{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://rizzz.dev' },
			{
				'@type': 'ListItem',
				position: 2,
				name: 'Web Development Blog',
				item: 'https://rizzz.dev/id/blog'
			},
			{
				'@type': 'ListItem',
				position: 3,
				name: 'Core Web Vitals',
				item: 'https://rizzz.dev/id/blog/core-web-vitals'
			}
		]);
	});

	it('resolves previous and next adjacent posts cleanly across boundaries', () => {
		const firstEdge = findAdjacentPosts(englishSeedPosts, englishSeedPosts[0].slug);
		expect(firstEdge.previousPost).toBeNull();
		expect(firstEdge.nextPost?.slug).toBe(englishSeedPosts[1].slug);

		const middleIndex = 1;
		const middle = findAdjacentPosts(englishSeedPosts, englishSeedPosts[middleIndex].slug);
		expect(middle.previousPost?.slug).toBe(englishSeedPosts[0].slug);
		expect(middle.nextPost?.slug).toBe(englishSeedPosts[2].slug);

		const lastPost = englishSeedPosts[englishSeedPosts.length - 1];
		const lastEdge = findAdjacentPosts(englishSeedPosts, lastPost.slug);
		expect(lastEdge.previousPost?.slug).toBe(englishSeedPosts[englishSeedPosts.length - 2].slug);
		expect(lastEdge.nextPost).toBeNull();

		const missing = findAdjacentPosts(englishSeedPosts, 'non-existent-slug');
		expect(missing).toEqual({ previousPost: null, nextPost: null });
	});

	it('parses all EN and ID seed posts into rich blocks, outlines, and reading time', () => {
		for (const postItem of [...englishSeedPosts, ...indonesianSeedPosts]) {
			const blocks = parseBlogBlocks(postItem.body);
			const outline = extractBlogOutline(postItem.body);
			const minutes = estimateReadingMinutes(postItem.body);

			expect(blocks.length).toBeGreaterThan(0);
			expect(outline.length).toBeGreaterThan(0);
			expect(minutes).toBeGreaterThanOrEqual(1);
			expect(blocks.some((blockItem) => blockItem.type === 'list')).toBe(true);
		}
	});
});
