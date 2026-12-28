<script lang="ts">
	import { Button, CopyText, Eyebrow, JsonLd, StatusBadge } from '$lib/components';
	import { content, lang, langHref } from '$lib/features/cms';
	import { jsonLdString, landing, idLanding } from '$lib/data';

	const data = $derived(lang.value === 'id' ? idLanding : landing);
	const socials = $derived(
		content.site.socials.filter((socialItem) => socialItem.href.startsWith('http'))
	);
	const workHref = $derived(langHref('/work'));

	const serviceJsonLd = $derived(
		jsonLdString({
			'@context': 'https://schema.org',
			'@type': 'Service',
			name:
				lang.value === 'id' ? 'Jasa Pembuatan Website Jakarta' : 'Custom Web Development Jakarta',
			serviceType: 'Web Development',
			description: data.metaDescription,
			provider: { '@type': 'Person', name: content.site.name, url: content.site.domain },
			areaServed:
				lang.value === 'id'
					? [
							{ '@type': 'Place', name: 'Jakarta' },
							{ '@type': 'Country', name: 'Indonesia' }
						]
					: [
							{ '@type': 'Place', name: 'Jakarta' },
							{ '@type': 'Place', name: 'Worldwide' }
						],
			url: `${content.site.domain}${lang.value === 'id' ? '/id' : ''}/jasa-pembuatan-website-jakarta`
		})
	);

	// FAQPage schema — Q&A halaman ini muncul sebagai rich result di Google.
	const faqJsonLd = $derived(
		jsonLdString({
			'@context': 'https://schema.org',
			'@type': 'FAQPage',
			mainEntity: data.faq.map((item) => ({
				'@type': 'Question',
				name: item.q,
				acceptedAnswer: { '@type': 'Answer', text: item.a }
			}))
		})
	);
</script>

<svelte:head>
	<title>{data.metaTitle}</title>
	<meta name="description" content={data.metaDescription} />
	<meta property="og:title" content={data.metaTitle} />
	<meta property="og:description" content={data.metaDescription} />
	<JsonLd data={serviceJsonLd} />
	<JsonLd data={faqJsonLd} />
</svelte:head>

<!-- Hero -->
<section
	class="hero-grid relative flex min-h-svh flex-col items-center overflow-hidden pt-32 pb-24 text-center"
>
	<div class="container-lux relative z-10 my-auto w-full">
		<div data-reveal>
			<StatusBadge>{data.badge}</StatusBadge>
		</div>

		<span class="eyebrow mt-8 justify-center" data-reveal data-reveal-delay={80}
			>{data.eyebrow}</span
		>

		<h1 class="hero-title mt-8" data-reveal data-reveal-delay={160}>
			<CopyText text={data.title} />
		</h1>

		<p class="mx-auto mt-6 max-w-xl text-body text-ink-mute" data-reveal data-reveal-delay={240}>
			{data.subtitle}
		</p>

		<div
			class="mt-12 flex flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:justify-center"
			data-reveal
			data-reveal-delay={320}
		>
			<Button href={`mailto:${content.site.email}`} icon="arrow-up-right" class="w-full sm:w-auto">
				{data.ctaContact}
			</Button>
			<Button href={workHref} variant="outline" class="w-full sm:w-auto">
				{data.ctaWork}
			</Button>
		</div>
	</div>
</section>

<!-- Services -->
<section class="section">
	<div class="container-lux">
		<Eyebrow>02 — {data.sectionServices}</Eyebrow>
		<p class="mt-6 max-w-xl text-body text-ink-mute lg:max-w-2xl" data-reveal>
			{data.servicesIntro}
		</p>
		<div class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3" data-reveal data-reveal-delay={120}>
			{#each data.services as service (service.num)}
				<article class="card flex flex-col gap-4 p-8">
					<span class="font-mono text-card font-bold tracking-mono text-ink-faint"
						>{service.num}</span
					>
					<h2 class="card-title tracking-title">{service.title}</h2>
					<p class="text-body text-ink-mute">{service.desc}</p>
				</article>
			{/each}
		</div>
	</div>
</section>

<!-- Why -->
<section class="section section-alt">
	<div class="container-lux grid grid-cols-1 gap-12 lg:grid-cols-2">
		<div data-reveal>
			<Eyebrow>03 — {data.sectionWhy}</Eyebrow>
			<h2 class="section-title">Solutions for ~real problems~.</h2>
		</div>
		<ul class="flex flex-col justify-center gap-6" data-reveal data-reveal-delay={120}>
			{#each data.why as item, index (index)}
				<li class="flex items-start gap-4 border-b border-line pb-6">
					<span class="mt-2 size-2 shrink-0 bg-ink" aria-hidden="true"></span>
					<p class="text-body text-ink-soft">{item}</p>
				</li>
			{/each}
		</ul>
	</div>
</section>

<!-- Process -->
<section class="section">
	<div class="container-lux">
		<Eyebrow>04 — {data.sectionProcess}</Eyebrow>
		<div
			class="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
			data-reveal
			data-reveal-delay={120}
		>
			{#each data.process as step (step.value)}
				<div class="card p-6">
					<span class="font-mono text-card font-bold tracking-mono text-ink-faint"
						>{step.value}</span
					>
					<p class="mt-4 text-body text-ink-soft">{step.label}</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<!-- FAQ -->
<section class="section section-alt">
	<div class="container-lux">
		<Eyebrow>05 — {data.sectionFaq}</Eyebrow>
		<div class="mt-12 flex flex-col gap-4" data-reveal data-reveal-delay={120}>
			{#each data.faq as item, index (index)}
				<details class="card p-6">
					<summary class="cursor-pointer text-body font-medium text-ink">{item.q}</summary>
					<p class="mt-4 text-body text-ink-mute">{item.a}</p>
				</details>
			{/each}
		</div>
	</div>
</section>

<!-- CTA -->
<section class="section">
	<div class="container-lux">
		<div class="card p-8 text-center md:p-16" data-reveal>
			<h2 class="section-title">{data.ctaTitle}</h2>
			<p class="mx-auto mt-6 max-w-xl text-body text-ink-mute">{data.ctaText}</p>
			<div class="mt-12 flex flex-wrap items-center justify-center gap-4">
				<Button href={`mailto:${content.site.email}`} icon="send">{data.ctaButton}</Button>
				{#each socials as social (social.label)}
					<Button href={social.href} variant="ghost" target="_blank" rel="noopener">
						{social.label}
					</Button>
				{/each}
			</div>
		</div>
	</div>
</section>
