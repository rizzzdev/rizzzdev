<script lang="ts">
	import { Button, SectionHeader, CopyText, ServiceCard } from '$lib/components';
	import { content, langHref } from '$lib/features/cms';
</script>

<section id="services" class="section">
	<div class="container-lux">
		<div class="flex flex-wrap items-end justify-between gap-6">
			<div data-reveal>
				<SectionHeader eyebrow={content.copy.eyebrowServices}>
					<CopyText text={content.copy.titleServices} />
				</SectionHeader>
			</div>
			<div class="mb-4" data-reveal data-reveal-delay={200}>
				<Button href={langHref('/services')} variant="ghost" icon="arrow-right"
					>{content.ui.servicesAllServices}</Button
				>
			</div>
		</div>

		<div class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each content.services as service, index (service.slug)}
				<ServiceCard {service} delay={index * 120} />
			{/each}
		</div>
	</div>
</section>
