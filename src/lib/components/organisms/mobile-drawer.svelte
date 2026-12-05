<script lang="ts">
	import { fly } from 'svelte/transition';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Icon } from '$lib/components';
	import { content, lang, langHref } from '$lib/features/cms';
	import { anchorHrefFor, otherLanguageHrefFor } from '$lib/features/navigation';

	let { open, onclose }: { open: boolean; onclose: () => void } = $props();

	const pathname = $derived(page.url.pathname);
	const linkHref = (id: string) => resolve(anchorHrefFor(pathname, id));
	const otherHref = $derived(resolve(otherLanguageHrefFor(pathname)));

	function focusFirst(node: HTMLDivElement) {
		node.querySelector('a')?.focus();
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && open) onclose();
	}
</script>

<svelte:window onkeydown={onKeydown} />

{#if open}
	<div
		id="mobile-drawer"
		class="mobile-drawer"
		use:focusFirst
		transition:fly={{ y: 24, duration: 300 }}
	>
		{#each content.site.nav as link (link.id)}
			<a href={linkHref(link.id)} onclick={onclose}>{link.label}</a>
		{/each}
		<div class="flex flex-col gap-3">
			<a class="btn btn-outline" href={resolve(langHref(content.site.cv))} onclick={onclose}>
				{content.ui.navDownloadCv}
				<Icon name="download" size={16} />
			</a>
			<a class="btn btn-ghost" href={otherHref} onclick={onclose}>
				{lang.value === 'id' ? 'EN' : 'ID'}
			</a>
		</div>
	</div>
{/if}
