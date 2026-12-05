<script lang="ts">
	import { master } from '$lib/features/cms';

	// Marquee memakai master data tech stacks (sama dengan grid About "stack I
	// trust") — satu sumber (DRY): CRUD tech stack di admin langsung terlihat
	// di keduanya. Hanya nama yang ditampilkan (role dipakai grid About).
	const marqueeItems = $derived(master.techStacks.map((tech) => tech.name));
</script>

<div class="marquee" aria-hidden="true">
	<div class="marquee-track">
		{#each marqueeItems as item (item)}
			<span class="marquee-item">{item}</span>
		{/each}
		{#each marqueeItems as item (item)}
			<span class="marquee-item">{item}</span>
		{/each}
	</div>
</div>
