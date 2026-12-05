<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, Icon } from '$lib/components/atoms';

	interface ErrorAlertProperties {
		title?: string;
		message: string;
		class?: string;
		onretry?: () => void;
		action?: Snippet;
	}

	let {
		title = 'Terjadi Kesalahan',
		message,
		class: className = '',
		onretry,
		action
	}: ErrorAlertProperties = $props();
</script>

<div
	role="alert"
	class="border-destructive/40 bg-destructive/10 text-destructive-foreground flex flex-col gap-3 border p-4 sm:flex-row sm:items-center sm:justify-between {className}"
>
	<div class="flex items-start gap-3">
		<span class="text-destructive mt-0.5">
			<Icon name="error" size={20} />
		</span>
		<div>
			<h4 class="text-foreground text-sm font-semibold">{title}</h4>
			<p class="text-muted-foreground mt-0.5 text-xs">{message}</p>
		</div>
	</div>

	<div class="flex items-center gap-2">
		{#if onretry}
			<Button variant="outline" onclick={onretry} class="h-8 text-xs">
				<Icon name="refresh" size={14} />
				<span>Coba Lagi</span>
			</Button>
		{/if}
		{#if action}
			{@render action()}
		{/if}
	</div>
</div>
