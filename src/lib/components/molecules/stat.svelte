<script lang="ts">
	let { value, label }: { value: string; label: string } = $props();
</script>

<div class="border border-line px-6 py-4">
	<b class="block font-mono text-stat font-semibold">{value}</b>
	<span class="font-mono text-micro font-medium tracking-label text-ink-mute uppercase"
		>{label}</span
	>
</div>
