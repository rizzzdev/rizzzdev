<script lang="ts">
	import { error } from '@sveltejs/kit';
	import { DetailPage } from '$lib/components';
	import { content } from '$lib/features/cms';

	let { params } = $props();

	const project = content.projects.find((projectItem) => projectItem.slug === params.slug);
	if (!project) error(404, 'Case study not found');
</script>

<svelte:head>
	<title>{project.title} — {content.site.name}</title>
	<meta name="description" content={project.summary} />
	<meta property="og:title" content={`${project.title} — ${content.site.name}`} />
	<meta property="og:description" content={project.summary} />
</svelte:head>

<DetailPage item={project} />
