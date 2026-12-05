<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '$lib/components';
	import { content } from '$lib/features/cms';

	const status = $derived(page.status);
	const notFound = $derived(status === 404);
</script>

<svelte:head>
	<title>{notFound ? 'Page not found' : 'Something went wrong'} — {content.site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="section flex min-h-svh items-center justify-center">
	<div class="container-lux text-center">
		<span class="eyebrow">Error {status}</span>
		<h1 class="hero-title mt-8">{notFound ? 'Page not found.' : 'Something went wrong.'}</h1>
		<p class="mx-auto mt-6 max-w-xl text-body text-ink-mute">
			{notFound
				? "The page you're looking for doesn't exist or has been moved."
				: 'An unexpected error occurred. Please try again in a moment.'}
		</p>
		<div class="mt-12 flex justify-center" data-reveal>
			<Button href="/">Back to home</Button>
		</div>
	</div>
</section>
