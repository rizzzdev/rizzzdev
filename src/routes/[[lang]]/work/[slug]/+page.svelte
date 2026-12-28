<script lang="ts">
	import { error } from '@sveltejs/kit';
	import { DetailPage, JsonLd } from '$lib/components';
	import { content, langHref } from '$lib/features/cms';
	import { resolveDetailOgImage } from '$lib/features/portfolio';
	import { jsonLdString } from '$lib/data';

	let { params } = $props();

	const project = content.projects.find((projectItem) => projectItem.slug === params.slug);
	if (!project) error(404, 'Case study not found');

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