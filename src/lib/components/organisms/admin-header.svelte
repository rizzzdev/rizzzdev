<script lang="ts">
	import { HamburgerIcon, ThemeToggle } from '$lib/components/atoms';
	import { adminSidebarState, toggleAdminSidebar } from '$lib/features/navigation';
</script>

<header
	class="border-line/60 flex h-14 items-center justify-between border-b bg-surface/80 px-4 backdrop-blur sm:px-6"
>
	<!-- Mobile Brand Logo on Left Side -->
	<div class="flex items-center gap-2 md:hidden">
		<span class="size-2 bg-ink" aria-hidden="true"></span>
		<span class="font-mono text-base font-semibold tracking-mono text-ink lowercase">rizzz.dev</span>
		<span
			class="border border-line-soft bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-mute"
		>
			CMS
		</span>
	</div>

	<!-- Empty spacer on desktop to push controls to the right -->
	<div class="hidden md:block"></div>

	<!-- Right Side Controls: Theme Toggle & Mobile Hamburger -->
	<div class="flex items-center gap-2">
		<ThemeToggle />

		<button
			type="button"
			class="btn btn-outline size-10 px-0 md:hidden"
			aria-label={adminSidebarState.isMobileSidebarOpen ? 'Tutup navigasi' : 'Buka navigasi'}
			aria-expanded={adminSidebarState.isMobileSidebarOpen}
			onclick={toggleAdminSidebar}
		>
			<HamburgerIcon isOpen={adminSidebarState.isMobileSidebarOpen} />
		</button>
	</div>
</header>
