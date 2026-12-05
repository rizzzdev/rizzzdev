<script lang="ts">
	import {
		Hero,
		Marquee,
		AboutSection,
		ServicesSection,
		WorkSection,
		BlogSection,
		ContactSection
	} from '$lib/components';
	import { content } from '$lib/features/cms';
</script>

<svelte:head>
	<title>{content.site.name} — {content.ui.metaHomeSuffix}</title>
	<meta property="og:title" content={`${content.site.name} — ${content.ui.metaHomeSuffix}`} />
	<meta property="og:description" content={content.site.description} />
	<meta name="twitter:title" content={`${content.site.name} — ${content.ui.metaHomeSuffix}`} />
	<meta name="twitter:description" content={content.site.description} />
</svelte:head>

<Hero />
<Marquee />
<AboutSection />
<ServicesSection />
<WorkSection />
<BlogSection />
<ContactSection />
