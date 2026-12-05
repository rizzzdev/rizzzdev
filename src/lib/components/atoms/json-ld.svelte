<script lang="ts">
	let { data }: { data: string } = $props();

	// Tag dibangun dari bagian terpisah: svelte-eslint-parser salah mengurai
	// literal `<script` di dalam template (batasan parser, bukan runtime).
	const openTag = '<scr' + 'ipt type="application/ld+json">';
	const closeTag = '</scr' + 'ipt>';
</script>

<!-- JSON-LD schema untuk <svelte:head> — satu-satunya tempat {@html} konten
	 head di seluruh situs (SoC). Data berasal dari modul SEO internal
	 (JSON.stringify objek konten, bukan input user mentah), aman dari XSS. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html openTag + data + closeTag}
