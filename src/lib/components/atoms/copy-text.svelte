<script lang="ts">
	import { copyParts } from '$lib/features/cms';

	let { text = '' }: { text?: string } = $props();
</script>

{#each copyParts(text) as part, index (index)}
	{#if part.em}<em>{part.text}</em>{:else}{part.text}{/if}
{/each}
