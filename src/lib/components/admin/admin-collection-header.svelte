<script lang="ts">
	let { label, onAdd }: { label: string; onAdd: () => void } = $props();
</script>

<div class="flex items-center justify-between">
	<span class="label-micro">{label}</span>
	<button type="button" class="btn btn-ghost px-2 py-1 text-micro" onclick={onAdd}>+ Add</button>
</div>
