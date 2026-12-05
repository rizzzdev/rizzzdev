<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Button, HamburgerIcon, Icon, MobileDrawer } from '$lib/components';
	import { content, lang, langHref } from '$lib/features/cms';
	import { themeStore, toggleTheme, initTheme, watchSystemTheme } from '$lib/features/theme';
	import {
		anchorHrefFor,
		homeHrefFor,
		isHomePath,
		otherLanguageHrefFor
	} from '$lib/features/navigation';

	let open = $state(false);
	let scrolled = $state(false);
	let activeId = $state('');
	let lastPath = $state('');

	const pathname = $derived(page.url.pathname);
	const isHome = $derived(isHomePath(pathname));
	const isAdmin = $derived(pathname === '/admin');
	const isLight = $derived(themeStore.value === 'light');
	const homeHref = $derived(resolve(homeHrefFor(pathname)));
	const linkHref = (id: string) => resolve(anchorHrefFor(pathname, id));

	// language switcher — real <a> link to the sibling URL in the other language
	// (crawlable by the prerenderer and by search engines)
	const otherHref = $derived(resolve(otherLanguageHrefFor(pathname)));

	// keep the store in sync with the anti-FOUC head script + follow system pref
	$effect(() => {
		initTheme();
		return watchSystemTheme();
	});

	$effect(() => {
		const onScroll = () => (scrolled = window.scrollY > 24);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	// lock body scroll while the drawer is open
	$effect(() => {
		document.body.style.overflow = open ? 'hidden' : '';
	});

	// close the drawer on navigation
	$effect(() => {
		const path = page.url.pathname;
		if (lastPath && path !== lastPath) open = false;
		lastPath = path;
	});

	// scrollspy — only meaningful on the home page
	$effect(() => {
		if (!isHome) {
			activeId = '';
			return;
		}
		if (!('IntersectionObserver' in window)) return;
		const sections = document.querySelectorAll('main section[id]');
		const spy = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) activeId = entry.target.id;
				}
			},
			{ rootMargin: '-40% 0px -55% 0px' }
		);
		sections.forEach((sectionElement) => spy.observe(sectionElement));
		return () => spy.disconnect();
	});

	function closeDrawer() {
		open = false;
	}
</script>

<header
	class="fixed inset-x-0 top-0 z-50 flex h-18 items-center border-b backdrop-blur-md transition-all duration-300 {scrolled
		? 'border-line bg-nav-solid'
		: 'border-transparent bg-nav'}"
>
	<div class="container-lux flex w-full items-center justify-between gap-6">
		<a
			href={homeHref}
			class="inline-flex items-center gap-2 font-mono text-lg font-semibold tracking-mono text-ink lowercase"
			aria-label="{content.site.name} — home"
			onclick={closeDrawer}
		>
			<span class="size-2 bg-ink" aria-hidden="true"></span>
			<span>{content.site.name}</span>
		</a>

		<nav aria-label="Primary" class="hidden md:block">
			<ul class="flex items-center gap-8">
				{#each content.site.nav as link (link.id)}
					<li>
						<a
							href={linkHref(link.id)}
							data-nav-id={link.id}
							class="nav-link {activeId === link.id ? 'active' : ''}"
						>
							{link.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>

		<div class="flex items-center gap-3">
			<!-- Tombol Download CV → halaman CV (print / save as PDF dari sana). -->
			<Button
				href={langHref(content.site.cv)}
				variant="outline"
				icon="download"
				class="hidden md:inline-flex"
			>
				{content.ui.navDownloadCv}
			</Button>

			{#if !isAdmin}
				<a
					href={otherHref}
					class="btn btn-outline size-12 px-0 md:w-auto md:px-4"
					aria-label={lang.value === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}
				>
					{lang.value === 'id' ? 'EN' : 'ID'}
				</a>
			{/if}

			<button
				type="button"
				class="btn btn-outline size-12 px-0 md:w-auto md:px-4"
				aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
				aria-pressed={isLight}
				onclick={toggleTheme}
			>
				<span class="relative block size-5" aria-hidden="true">
					<Icon
						name="sun"
						size={20}
						class="absolute inset-0 transition-all duration-300 {isLight
							? 'rotate-90 opacity-0'
							: 'rotate-0 opacity-100'}"
					/>
					<Icon
						name="moon"
						size={20}
						class="absolute inset-0 transition-all duration-300 {isLight
							? 'rotate-0 opacity-100'
							: '-rotate-90 opacity-0'}"
					/>
				</span>
			</button>

			<button
				type="button"
				class="btn btn-outline size-12 px-0 md:hidden"
				aria-expanded={open}
				aria-controls="mobile-drawer"
				aria-label={open ? 'Close menu' : 'Toggle menu'}
				onclick={() => (open = !open)}
			>
				<HamburgerIcon isOpen={open} />
			</button>
		</div>
	</div>
</header>

<MobileDrawer {open} onclose={closeDrawer} />
