import { describe, expect, it } from 'bun:test';
import { InMemoryPostAdapter } from '$lib/adapters/in-memory-post.adapter';
import { PostRepository, PostService, extractPostFormInput } from '$lib/modules/posts';
import { filterAndPaginatePosts, getBlogCategoryFilters } from '$lib/features/blog';
import type { Post } from '$lib/data';

describe('Phase 3 — Post Draft/Published Status & Blog Filter/Pagination', () => {
	it('separates published posts from drafts and toggles status via PostService', async () => {
		const postAdapter = new InMemoryPostAdapter();
		const postRepository = new PostRepository(postAdapter);
		const postService = new PostService(postRepository);

		const createdDraft = await postService.createPost(
			{
				lang: 'EN',
				slug: 'untranslated-draft-post',
				title: 'Untranslated Draft Post',
				status: 'DRAFT',
				category: 'architecture',
				date: '2026-12-28'
			},
			'admin'
		);

		expect(createdDraft.status).toBe('DRAFT');

		const allEnPosts = await postService.listActivePosts('EN');
		const publishedEnPosts = await postService.listPublishedPosts('EN');

		expect(allEnPosts.some((postItem) => postItem.slug === 'untranslated-draft-post')).toBe(true);
		expect(publishedEnPosts.some((postItem) => postItem.slug === 'untranslated-draft-post')).toBe(
			false
		);

		const publishedPost = await postService.togglePostStatus(createdDraft.id, 'admin');
		expect(publishedPost.status).toBe('PUBLISHED');

		const refreshedPublishedPosts = await postService.listPublishedPosts('EN');
		expect(
			refreshedPublishedPosts.some((postItem) => postItem.slug === 'untranslated-draft-post')
		).toBe(true);

		const revertedDraft = await postService.togglePostStatus(createdDraft.id, 'admin');
		expect(revertedDraft.status).toBe('DRAFT');
	});

	it('extracts post status from FormData with PUBLISHED default', () => {
		const draftForm = new FormData();
		draftForm.set('slug', 'my-draft');
		draftForm.set('title', 'My Draft');
		draftForm.set('status', 'DRAFT');

		const publishedForm = new FormData();
		publishedForm.set('slug', 'my-post');
		publishedForm.set('title', 'My Post');

		expect(extractPostFormInput(draftForm).status).toBe('DRAFT');
		expect(extractPostFormInput(publishedForm).status).toBe('PUBLISHED');
	});

	it('builds category filter options and filters + paginates public blog posts', () => {
		const categories = [
			{ slug: 'performance', name: 'Performance' },
			{ slug: 'architecture', name: 'Architecture' }
		];
		const filterOptions = getBlogCategoryFilters('All', categories);
		expect(filterOptions).toEqual([
			{ key: 'all', label: 'All' },
			{ key: 'performance', label: 'Performance' },
			{ key: 'architecture', label: 'Architecture' }
		]);

		const samplePosts: Post[] = Array.from({ length: 12 }, (_, index) => ({
			slug: `post-${index + 1}`,
			category: index % 2 === 0 ? 'performance' : 'architecture',
			date: '2026-12-28',
			title: index === 0 ? 'Core Web Vitals Deep Dive' : `Article ${index + 1}`,
			excerpt: index === 1 ? 'Scalable backend patterns' : 'General engineering notes',
			body: ['Body content'],
			related: []
		}));

		const performancePage1 = filterAndPaginatePosts(samplePosts, {
			category: 'performance',
			query: '',
			page: 1,
			pageSize: 4
		});
		expect(performancePage1.totalItems).toBe(6);
		expect(performancePage1.totalPages).toBe(2);
		expect(performancePage1.items).toHaveLength(4);

		const searchResult = filterAndPaginatePosts(samplePosts, {
			category: 'all',
			query: 'scalable',
			page: 99,
			pageSize: 9
		});
		expect(searchResult.totalItems).toBe(1);
		expect(searchResult.currentPage).toBe(1);
		expect(searchResult.items[0].slug).toBe('post-2');
	});
});
