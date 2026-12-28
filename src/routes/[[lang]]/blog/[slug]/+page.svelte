<script lang="ts">
	import { error } from '@sveltejs/kit';
	import { DetailPage, JsonLd } from '$lib/components';
	import { content, langHref } from '$lib/features/cms';
	import { thumbnailSrc } from '$lib/features/api';
	import { jsonLdString, resolvePrimaryThumbnail, toIsoDate } from '$lib/data';

	let { params } = $props();

	const post = content.posts.find((postItem) => postItem.slug === params.slug);
	if (!post) error(404, 'Article not found');

	const published = $derived(toIsoDate(post.date));
	const primaryThumbnail = $derived(resolvePrimaryThumbnail(post));
	// Gambar artikel: thumbnail/gambar pertama bila ada (URL absolut), else OG default.
	const articleImage = $derived(
		primaryThumbnail ? thumbnailSrc(primaryThumbnail) : `${content.site.domain}/og-image.jpg`
	);
	const articleJsonLd = $derived(
		jsonLdString({
			'@context': 'https://schema.org',
			'@type': 'Article',
			headline: post.title,
			description: post.excerpt,
			datePublished: published || undefined,
			dateModified: published || undefined,
			author: { '@type': 'Person', name: content.site.name, url: content.site.domain },
			publisher: { '@type': 'Person', name: content.site.name },
			mainEntityOfPage: `${content.site.domain}${langHref(`/blog/${post.slug}`)}`,
			image: articleImage
		})
	);
	const faqJsonLd = $derived(
		post.faq?.length
			? jsonLdString({
					'@context': 'https://schema.org',
					'@type': 'FAQPage',
					mainEntity: post.faq.map((faqItem) => ({
						'@type': 'Question',
						name: faqItem.q,
						acceptedAnswer: { '@type': 'Answer', text: faqItem.a }
					}))
				})
			: ''
	);
</script>

<svelte:head>
	<title>{post.title} — {content.site.name}</title>
	<meta name="description" content={post.excerpt} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={`${post.title} — ${content.site.name}`} />
	<meta property="og:description" content={post.excerpt} />
	<meta property="og:image" content={articleImage} />
	{#if published}
		<meta property="article:published_time" content={published} />
	{/if}
	<meta name="twitter:title" content={`${post.title} — ${content.site.name}`} />
	<meta name="twitter:description" content={post.excerpt} />
	<meta name="twitter:image" content={articleImage} />
	<JsonLd data={articleJsonLd} />
	{#if faqJsonLd}<JsonLd data={faqJsonLd} />{/if}
</svelte:head>

<DetailPage item={post} />
