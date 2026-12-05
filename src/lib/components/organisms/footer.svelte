<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Icon } from '$lib/components';
	import { content } from '$lib/features/cms';
	import { homeHrefFor, isHomePath } from '$lib/features/navigation';

	const pathname = $derived(page.url.pathname);
	const isHome = $derived(isHomePath(pathname));
	const year = new Date().getFullYear();

	function toTop(event: MouseEvent) {
		if (!isHome) {
			event.preventDefault();
			window.scrollTo({ top: 0, behavior: 'smooth' });
		}
	}
</script>

<footer class="border-t border-line py-12">
	<div class="container-lux flex flex-wrap items-center justify-between gap-6">
		<p class="font-mono text-btn tracking-hairline text-ink-mute">
			© {year} <b class="font-semibold text-ink-soft">{content.site.name}</b> — {content.site
				.tagline} · {content.site.location}.
		</p>
		<div class="flex items-center gap-6">
			<a
				href={isHome ? '#top' : resolve(homeHrefFor(pathname))}
				onclick={toTop}
				class="inline-flex items-center gap-2 font-mono text-meta font-semibold tracking-mono text-ink-soft uppercase transition-colors duration-300 hover:text-ink"
			>
				<span>{content.ui.footerBackToTop}</span>
				<Icon
					name="arrow-up"
					size={16}
					class="transition-transform duration-300 hover:-translate-y-1"
				/>
			</a>
		</div>
	</div>
</footer>
