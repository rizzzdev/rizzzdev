<script lang="ts">
	import { setLang, type Lang } from '$lib/features/cms';
	import { trackPageVisit } from '$lib/features/analytics';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';

	let {
		data,
		children
	}: {
		data: { lang: Lang };
		children: import('svelte').Snippet;
	} = $props();

	// Keep the global language store in sync with the URL — the layout load
	// already set the store for SSR/prerender; the effect covers client-side nav
	// and corrects <html lang> (SvelteKit can't set it at SSR time).
	$effect(() => {
		setLang(data.lang);
		document.documentElement.lang = data.lang;
	});

	// Visitor analytics: kirim satu event per navigasi (halaman publik saja).
	// Halaman admin tidak dilacak. Fail-safe — kegagalan tracking tidak pernah
	// mengganggu navigasi pengunjung.
	afterNavigate((navigation) => {
		const path = navigation.to?.url.pathname ?? page.url.pathname;
		if (path.startsWith('/admin')) return;
		void trackPageVisit(path, document.referrer, data.lang);
	});
</script>

{@render children()}
