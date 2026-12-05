<script lang="ts">
	import { resolve } from '$app/paths';
	import type { ActionData } from './$types';
	import { QuickLoginForm } from '$lib/components/organisms';

	interface PageProperties {
		form: ActionData;
	}

	let { form }: PageProperties = $props();
</script>

<svelte:head>
	<title>Masuk Admin CMS — rizzzdev</title>
</svelte:head>

<div class="bg-base flex min-h-screen items-center justify-center px-4 py-12">
	<div class="w-full max-w-md">
		<div class="mb-8 flex flex-col items-center text-center">
			<a href={resolve('/')} class="inline-flex items-center gap-2.5 font-mono text-2xl font-bold tracking-mono text-ink lowercase">
				<span class="bg-ink size-2.5" aria-hidden="true"></span>
				<span>rizzz.dev</span>
				<span
					class="border-line-soft bg-surface-2 text-ink-mute border px-2 py-0.5 font-mono text-xs font-semibold uppercase tracking-wider"
					>CMS</span
				>
			</a>
			<h1 class="text-ink mt-4 text-xl font-bold tracking-tight">Admin CMS Workspace</h1>
			<p class="text-ink-mute mt-1 text-xs">
				Masuk untuk mengelola seluruh layanan, portofolio, artikel, dan analitik.
			</p>
		</div>

		<div class="border-border/80 border bg-surface/80 p-6 shadow-2xl backdrop-blur">
			<QuickLoginForm errorMessage={form?.errorMessage} />
		</div>

		<div class="mt-6 text-center">
			<a
				href={resolve('/')}
				class="text-muted-foreground hover:text-foreground text-xs transition-colors"
			>
				← Kembali ke Website Utama
			</a>
		</div>
	</div>
</div>
