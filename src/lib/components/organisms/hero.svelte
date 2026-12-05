<script lang="ts">
	import { Button, CopyText, StatusBadge } from '$lib/components';
	import { content } from '$lib/features/cms';
</script>

<section
	id="top"
	class="hero-grid relative flex min-h-svh flex-col items-center overflow-hidden pt-32 pb-24 text-center md:pb-0"
>
	<div class="container-lux relative z-10 my-auto w-full max-w-4xl">
		<div data-reveal>
			<StatusBadge>{content.copy.heroBadge}</StatusBadge>
		</div>

		<h1 class="hero-title mt-8" data-reveal data-reveal-delay={120}>
			<CopyText text={content.copy.heroTitle} />
		</h1>

		<p class="mx-auto mt-6 max-w-xl text-body text-ink-mute" data-reveal data-reveal-delay={240}>
			{content.copy.heroSubtitle}
		</p>

		<div
			class="mt-12 flex flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:justify-center"
			data-reveal
			data-reveal-delay={360}
		>
			<Button href="#work" icon="arrow-down" class="w-full sm:w-auto"
				>{content.copy.heroCtaWork}</Button
			>
			<Button href="#contact" variant="outline" class="w-full sm:w-auto">
				{content.copy.heroCtaProject}
			</Button>
		</div>
	</div>

	<div class="watermark" aria-hidden="true">{content.ui.heroWatermark}</div>

	<div class="scroll-indicator" aria-hidden="true">
		<span>{content.ui.heroScroll}</span>
		<span class="line"></span>
	</div>
</section>
