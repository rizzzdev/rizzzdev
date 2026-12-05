<script lang="ts">
	import { SectionHeader, CopyText, ServiceCard } from '$lib/components';
	import { content } from '$lib/features/cms';
</script>

<section id="services" class="section section-alt section-bordered">
	<div class="container-lux">
		<div data-reveal>
			<SectionHeader eyebrow={content.copy.eyebrowServices}>
				<CopyText text={content.copy.titleServices} />
			</SectionHeader>
		</div>

		<div class="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-3">
			{#each content.services as service, index (service.slug)}
				<ServiceCard {service} delay={index * 120} />
			{/each}
		</div>
	</div>
</section>
