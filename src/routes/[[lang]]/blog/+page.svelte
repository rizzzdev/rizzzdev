<script lang="ts">
	import { BackHomeLink, BlogCard, Eyebrow } from '$lib/components';
	import { content, langHref } from '$lib/features/cms';

	const description = $derived(content.ui.metaBlogDescription);
</script>

<svelte:head>
	<title>{content.ui.metaBlogTitle} — {content.site.name}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={`${content.ui.metaBlogTitle} — ${content.site.name}`} />
	<meta property="og:description" content={description} />
	<meta name="twitter:title" content={`${content.ui.metaBlogTitle} — ${content.site.name}`} />
	<meta name="twitter:description" content={description} />
</svelte:head>

<div class="min-h-svh pt-34 pb-24">
	<div class="container-lux">
		<BackHomeLink href={langHref('/')} label={content.ui.indexBackHome} />

		<header class="max-w-3xl">
			<Eyebrow>{content.copy.blogIndexEyebrow}</Eyebrow>
			<h1 class="mt-4 font-serif text-detail tracking-title">
				{content.copy.blogIndexHeading}
				{#if content.copy.blogIndexEmphasis}<em>{content.copy.blogIndexEmphasis}</em>{/if}.
			</h1>
			<p class="mt-6 max-w-xl text-body text-ink-mute">{content.copy.blogIndexTagline}</p>
		</header>

		<section class="mt-16">
			<h2 class="mb-6 font-serif text-list">{content.copy.blogIndexGroupTitle}</h2>
			<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
				{#each content.posts as post, index (post.slug)}
					<BlogCard {post} delay={index * 120} />
				{/each}
			</div>
		</section>
	</div>
</div>
