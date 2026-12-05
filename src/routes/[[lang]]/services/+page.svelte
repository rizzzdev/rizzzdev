<script lang="ts">
	import { IndexPage } from '$lib/components';
	import { content } from '$lib/features/cms';

	const description = $derived(content.ui.metaServicesDescription);
</script>

<svelte:head>
	<title>{content.ui.metaServicesTitle} — {content.site.name}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={`${content.ui.metaServicesTitle} — ${content.site.name}`} />
	<meta property="og:description" content={description} />
	<meta name="twitter:title" content={`${content.ui.metaServicesTitle} — ${content.site.name}`} />
	<meta name="twitter:description" content={description} />
</svelte:head>
<IndexPage
	eyebrow={content.copy.servicesIndexEyebrow}
	heading={content.copy.servicesIndexHeading}
	emphasis={content.copy.servicesIndexEmphasis}
	tagline={content.copy.servicesIndexTagline}
	groups={[{ title: content.copy.servicesIndexGroupTitle, items: content.services }]}
/>
