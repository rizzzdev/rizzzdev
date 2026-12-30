<script lang="ts">
	import { Button, CopyText } from '$lib/components';
	import { content, langHref } from '$lib/features/cms';
</script>

<div
	class="mt-14 flex flex-col items-start gap-6 border border-line bg-base-alt p-6 sm:mt-20 sm:p-8 lg:mt-24 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:p-12"
>
	<div class="flex flex-col gap-4">
		<h2 class="font-serif text-intro">
			<CopyText text={content.copy.detailCtaTitle} />
		</h2>
		<p class="max-w-2xl text-ink-mute">{content.copy.detailCtaText}</p>
	</div>
	<Button href={langHref('/#contact')} class="shrink-0">{content.copy.heroCtaProject}</Button>
</div>
