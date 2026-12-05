<script lang="ts">
	import { Button, CopyText } from '$lib/components';
	import { content, langHref } from '$lib/features/cms';
</script>

<div class="mt-24 flex flex-col items-start gap-6 border border-line bg-base-alt p-12">
	<h2 class="font-serif text-intro">
		<CopyText text={content.copy.detailCtaTitle} />
	</h2>
	<p class="text-ink-mute">{content.copy.detailCtaText}</p>
	<Button href={langHref('/#contact')}>{content.copy.heroCtaProject}</Button>
</div>
