<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import favicon from '$lib/assets/favicon.svg';
	import { JsonLd, SkipLink, Nav, Footer, ConfirmModal } from '$lib/components';
	import { jsonLdString, personJsonLd } from '$lib/data';
	import { content, lang } from '$lib/features/cms';
	import { initReveal } from '$lib/features/reveal';
	import { englishHrefFor, indonesianHrefFor } from '$lib/features/navigation';

	let { children } = $props();

	// Language-aware URL mapping: English lives at the root, Indonesian under /id.
	const pathname = $derived(page.url.pathname);
	const isAdministrativeArea = $derived(
		pathname.startsWith('/admin') || pathname.startsWith('/auth')
	);
	const enHref = $derived(englishHrefFor(content.site.domain, pathname));
	const idHref = $derived(indonesianHrefFor(content.site.domain, pathname));
	const canonical = $derived(`${content.site.domain}${pathname}`);

	const siteJsonLd = $derived(
		jsonLdString({
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			name: content.site.name,
			url: content.site.domain,
			inLanguage: lang.value
		})
	);
	const orgJsonLd = $derived(
		jsonLdString({
			'@context': 'https://schema.org',
			'@type': 'Organization',
			name: content.site.name,
			url: content.site.domain,
			logo: `${content.site.domain}/og-image.jpg`,
			sameAs: content.site.socials
				.map((socialItem) => socialItem.href)
				.filter((href) => href.startsWith('http'))
		})
	);

	// one reveal observer for the whole app; re-scan after client-side navigation
	$effect(() => {
		void page.url;
		return initReveal();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	{#if isAdministrativeArea}
		<meta name="robots" content="noindex, nofollow" />
	{:else}
		<meta name="description" content={content.site.description} />
		<meta name="keywords" content={content.site.keywords} />
		<meta name="author" content={content.site.name} />
		<meta name="robots" content="index, follow" />
		<meta property="og:type" content="website" />
		<meta property="og:site_name" content={content.site.name} />
		<meta property="og:url" content={canonical} />
		<meta property="og:image" content={`${content.site.domain}/og-image.jpg`} />
		<meta property="og:locale" content={lang.value === 'id' ? 'id_ID' : 'en_US'} />
		<meta name="twitter:card" content="summary_large_image" />
		<meta name="twitter:image" content={`${content.site.domain}/og-image.jpg`} />
		<meta name="twitter:site" content="@rizzzdev" />
		<link rel="canonical" href={canonical} />
		<link rel="alternate" hreflang="en" href={enHref} />
		<link rel="alternate" hreflang="id" href={idHref} />
		<link rel="alternate" hreflang="x-default" href={`${content.site.domain}/`} />
		<link
			rel="alternate"
			type="application/rss+xml"
			title="{content.site.name} — Blog"
			href={`${content.site.domain}/feed.xml`}
		/>
		<JsonLd data={personJsonLd(content.site)} />
		<JsonLd data={siteJsonLd} />
		<JsonLd data={orgJsonLd} />
	{/if}
</svelte:head>

{#if !isAdministrativeArea}
	<SkipLink />
	<Nav />
{/if}

<main id="main">{@render children()}</main>

{#if !isAdministrativeArea}
	<Footer />
{/if}

<!-- Konfirmasi global — satu mount untuk seluruh situs (publik + admin). -->
<ConfirmModal />
