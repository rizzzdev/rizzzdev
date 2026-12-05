<script lang="ts">
	import { IndexPage } from '$lib/components';
	import { content } from '$lib/features/cms';

	const description = $derived(content.ui.metaWorkDescription);
</script>

<svelte:head>
	<title>{content.ui.metaWorkTitle} — {content.site.name}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={`${content.ui.metaWorkTitle} — ${content.site.name}`} />
	<meta property="og:description" content={description} />
	<meta name="twitter:title" content={`${content.ui.metaWorkTitle} — ${content.site.name}`} />
	<meta name="twitter:description" content={description} />
</svelte:head>
<IndexPage
	eyebrow={content.copy.workIndexEyebrow}
	heading={content.copy.workIndexHeading}
	emphasis={content.copy.workIndexEmphasis}
	tagline={content.copy.workIndexTagline}
	groups={[{ title: content.copy.workIndexGroupTitle, items: content.projects }]}
/>
