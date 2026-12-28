<script lang="ts">
	let { value, label }: { value: string; label: string } = $props();
</script>

<div class="flex items-baseline justify-between gap-4 border-b border-line py-3 last:border-0">
	<b class="font-mono text-outline-sm leading-snug">{value}</b>
	<span
		class="shrink-0 text-right font-mono text-micro font-medium tracking-label text-ink-mute uppercase"
	>
		{label}
	</span>
</div>
