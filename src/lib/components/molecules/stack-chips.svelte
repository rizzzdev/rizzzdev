<script lang="ts">
	import { techNames } from '$lib/features/cms';

	let { items }: { items: string[] } = $props();
</script>

<div class="flex flex-wrap gap-2">
	{#each techNames(items) as item (item)}<span class="badge">{item}</span>{/each}
</div>
