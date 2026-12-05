<script lang="ts">
	import { error } from '@sveltejs/kit';
	import { DetailPage, JsonLd } from '$lib/components';
	import { content, langHref } from '$lib/features/cms';
	import { jsonLdString } from '$lib/data';

	let { params } = $props();

	const service = content.services.find((serviceItem) => serviceItem.slug === params.slug);
	if (!service) error(404, 'Service not found');

	const serviceJsonLd = $derived(
		jsonLdString({
			'@context': 'https://schema.org',
			'@type': 'Service',
			name: service.title,
			serviceType: service.title,
			description: service.blurb || service.tagline,
			provider: { '@type': 'Person', name: content.site.name, url: content.site.domain },
			areaServed: { '@type': 'Place', name: content.site.location },
			url: `${content.site.domain}${langHref(`/services/${service.slug}`)}`
		})
	);
</script>

<svelte:head>
	<title>{service.title} — {content.site.name}</title>
	<meta name="description" content={service.tagline} />
	<meta property="og:title" content={`${service.title} — ${content.site.name}`} />
	<meta property="og:description" content={service.tagline} />
	<JsonLd data={serviceJsonLd} />
</svelte:head>

<DetailPage item={service} />
