<script lang="ts">
	let { value, label }: { value: string; label: string } = $props();
</script>

<div
	class="flex min-w-0 flex-col gap-1.5 border-b border-line py-4 first:pt-0 last:border-0 last:pb-0"
>
	<b class="min-w-0 font-mono text-outline-sm leading-snug font-semibold break-words text-ink">
		{value}
	</b>
	<span class="min-w-0 text-caption leading-relaxed break-words text-ink-mute">
		{label}
	</span>
</div>
