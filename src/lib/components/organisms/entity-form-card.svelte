<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';
	import { Button, Icon, Spinner } from '$lib/components/atoms';

	interface EntityFormCardProperties {
		title: string;
		description?: string;
		actionUrl?: string;
		submitLabel?: string;
		submittingLabel?: string;
		cancelHref?: string;
		class?: string;
		children: Snippet;
		actions?: Snippet;
	}

	let {
		title,
		description,
		actionUrl = '?/save',
		submitLabel = 'Simpan Data',
		submittingLabel = 'Menyimpan...',
		cancelHref,
		class: className = '',
		children,
		actions
	}: EntityFormCardProperties = $props();

	let formSubmitting = $state(false);
</script>

<div class="border-border/60 overflow-hidden border bg-surface/60 {className}">
	<div class="border-border/60 border-b px-6 py-4">
		<h2 class="text-foreground font-semibold text-base">{title}</h2>
		{#if description}
			<p class="text-muted-foreground mt-0.5 text-xs">{description}</p>
		{/if}
	</div>

	<form
		method="POST"
		action={actionUrl}
		use:enhance={() => {
			formSubmitting = true;
			return async ({ update }) => {
				await update();
				formSubmitting = false;
			};
		}}
		class="flex flex-col gap-6 p-6"
	>
		{@render children()}

		<div class="border-border/60 flex items-center justify-end gap-3 border-t pt-4">
			{#if cancelHref}
				<a
					href={resolve(cancelHref)}
					class="text-muted-foreground hover:text-foreground px-4 py-2 text-xs font-medium hover:bg-white/5"
				>
					Batal
				</a>
			{/if}

			{#if actions}
				{@render actions()}
			{:else}
				<Button type="submit" disabled={formSubmitting} class="disabled:opacity-50">
					{#if formSubmitting}
						<Spinner size={14} class="mr-1.5" />
						<span>{submittingLabel}</span>
					{:else}
						<Icon name="check" size={16} class="mr-1.5" />
						<span>{submitLabel}</span>
					{/if}
				</Button>
			{/if}
		</div>
	</form>
</div>
