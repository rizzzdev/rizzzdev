<script lang="ts">
	import { Button, SectionHeader, CopyText, BlogCard } from '$lib/components';
	import { content, langHref } from '$lib/features/cms';
	import { featuredPosts } from '$lib/features/blog';

	const visiblePosts = $derived(featuredPosts(content.posts, 3));
</script>

<section id="blog" class="section">
	<div class="container-lux">
		<div class="flex flex-wrap items-end justify-between gap-6">
			<div data-reveal>
				<SectionHeader eyebrow={content.copy.eyebrowBlog}>
					<CopyText text={content.copy.titleBlog} />
				</SectionHeader>
			</div>
			<div class="mb-4" data-reveal data-reveal-delay={200}>
				<Button href={langHref('/blog')} variant="ghost" icon="arrow-right"
					>{content.ui.blogAllArticles}</Button
				>
			</div>
		</div>

		<div class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each visiblePosts as post, index (post.slug)}
				<BlogCard {post} delay={index * 120} />
			{/each}
		</div>
	</div>
</section>
