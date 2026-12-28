<script lang="ts">
	import { DetailPage, JsonLd } from '$lib/components';
	import { content, langHref } from '$lib/features/cms';
	import { resolveDetailOgImage } from '$lib/features/portfolio';
	import { jsonLdString } from '$lib/data';

	let { data } = $props();

	const project = $derived(
		content.projects.find((projectItem) => projectItem.slug === data.project.slug) ?? data.project
	);

	const projectImage = $derived(
		resolveDetailOgImage(content.site.domain, project.thumbnail, project.gallery)
	);
	const projectJsonLd = $derived(
		jsonLdString({
			'@context': 'https://schema.org',
			'@type': 'CreativeWork',
			name: project.title,
			description: project.summary,
			dateCreated: project.year || undefined,
			creator: { '@type': 'Person', name: content.site.name, url: content.site.domain },
			url: `${content.site.domain}${langHref(`/work/${project.slug}`)}`,
			image: projectImage
		})
	);
</script>

<svelte:head>
	<title>{project.title} — {content.site.name}</title>
	<meta name="description" content={project.summary} />
	<meta property="og:title" content={`${project.title} — ${content.site.name}`} />
	<meta property="og:description" content={project.summary} />
	<meta property="og:image" content={projectImage} />
	<meta name="twitter:title" content={`${project.title} — ${content.site.name}`} />
	<meta name="twitter:description" content={project.summary} />
	<meta name="twitter:image" content={projectImage} />
	<JsonLd data={projectJsonLd} />
</svelte:head>

<DetailPage item={project} />
