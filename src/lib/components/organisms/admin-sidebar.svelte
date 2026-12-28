<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Badge, HamburgerIcon, Icon } from '$lib/components/atoms';
	import { adminSidebarState, closeAdminSidebar } from '$lib/features/navigation';

	interface AdminSidebarProperties {
		unreadInquiriesCount?: number;
		username?: string;
		class?: string;
	}

	let {
		unreadInquiriesCount = 0,
		username = 'admin',
		class: className = ''
	}: AdminSidebarProperties = $props();

	let previousPathname = $state('');

	const navigationLinks = $derived([
		{ href: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
		{ href: '/admin/services', label: 'Services', icon: 'design_services' },
		{ href: '/admin/projects', label: 'Projects', icon: 'work' },
		{ href: '/admin/posts', label: 'Posts', icon: 'article' },
		{ href: '/admin/media', label: 'Media', icon: 'perm_media' },
		{ href: '/admin/master-data', label: 'Master Data', icon: 'database' },
		{
			href: '/admin/inquiries',
			label: 'Inquiries',
			icon: 'mail',
			badge: unreadInquiriesCount > 0 ? unreadInquiriesCount : undefined
		},
		{ href: '/admin/analytics', label: 'Analytics', icon: 'insights' },
		{ href: '/admin/audit-log', label: 'Audit Log', icon: 'history' }
	]);

	function isLinkActive(currentPath: string, linkHref: string): boolean {
		if (linkHref === '/admin/dashboard') {
			return currentPath === '/admin/dashboard';
		}
		return currentPath.startsWith(linkHref);
	}

	$effect(() => {
		const currentPath = page.url.pathname;
		if (previousPathname && currentPath !== previousPathname) {
			closeAdminSidebar();
		}
		previousPathname = currentPath;
	});

	$effect(() => {
		if (typeof document !== 'undefined') {
			if (adminSidebarState.isMobileSidebarOpen) {
				document.body.style.overflow = 'hidden';
			} else {
				document.body.style.overflow = '';
			}
		}
		return () => {
			if (typeof document !== 'undefined') {
				document.body.style.overflow = '';
			}
		};
	});
</script>

<aside
	class="flex-col border-r border-line/60 bg-surface backdrop-blur transition-all {adminSidebarState.isMobileSidebarOpen
		? 'fixed inset-0 z-50 flex h-dvh max-h-screen w-full overflow-y-auto'
		: 'hidden md:flex md:w-64'} md:sticky md:top-0 md:h-screen md:max-h-screen md:flex-shrink-0 md:overflow-y-auto {className}"
>
	<!-- Brand Logo Header (Matching Portfolio Brand Logo without Color Clash) -->
	<div class="flex h-14 items-center justify-between border-b border-line/60 px-5">
		<a
			href={resolve('/admin/dashboard')}
			class="inline-flex items-center gap-2 font-mono font-semibold tracking-mono text-base text-ink lowercase"
			onclick={closeAdminSidebar}
		>
			<span class="size-2 bg-ink" aria-hidden="true"></span>
			<span>rizzz.dev</span>
			<span
				class="border border-line-soft bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-ink-mute uppercase"
			>
				CMS
			</span>
		</a>

		<!-- Mobile Close Button (using DRY HamburgerIcon with isOpen={true} showing X) -->
		<button
			type="button"
			class="btn btn-outline size-9 px-0 md:hidden"
			onclick={closeAdminSidebar}
			aria-label="Tutup navigasi sidebar"
		>
			<HamburgerIcon isOpen={true} />
		</button>
	</div>

	<!-- Navigation Links with Prominent UI Active Menu -->
	<nav class="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
		{#each navigationLinks as navItem (navItem.href)}
			{@const active = isLinkActive(page.url.pathname, navItem.href)}
			<a
				href={resolve(navItem.href)}
				onclick={closeAdminSidebar}
				class="group relative flex items-center justify-between px-3 py-2.5 text-sm font-medium transition-all duration-150 {active
					? 'bg-surface-2 font-semibold text-ink shadow-xs'
					: 'text-ink-mute hover:bg-surface-2/60 hover:text-ink'}"
			>
				{#if active}
					<span class="absolute inset-y-1.5 left-0 w-1 bg-ink" aria-hidden="true"></span>
				{/if}

				<div class="flex items-center gap-3">
					<Icon
						name={navItem.icon}
						size={18}
						class={active ? 'text-ink' : 'text-ink-mute transition-colors group-hover:text-ink'}
					/>
					<span>{navItem.label}</span>
				</div>

				{#if navItem.badge !== undefined}
					<Badge
						variant="solid"
						class="px-1.5 py-0.5 text-[10px] {active
							? 'bg-ink font-bold text-base'
							: 'border border-line-soft bg-surface text-ink-mute'}"
					>
						{navItem.badge}
					</Badge>
				{/if}
			</a>
		{/each}
	</nav>

	<!-- Bottom Section: Public Site Link + Profile Card + Logout (flex-col) -->
	<div class="flex flex-col gap-2.5 border-t border-line/60 p-3">
		<div class="flex flex-col gap-2.5 border border-line-soft bg-surface-2/50 p-3">
			<div class="flex items-center gap-2.5">
				<div
					class="flex size-8 items-center justify-center border border-line-soft bg-surface-2 text-ink"
				>
					<Icon name="person" size={16} />
				</div>
				<div class="flex min-w-0 flex-1 flex-col">
					<span class="truncate text-xs font-semibold text-ink">{username}</span>
					<span class="text-[10px] text-ink-mute">Administrator</span>
				</div>
			</div>

			<form method="POST" action="/auth/logout" class="w-full">
				<button
					type="submit"
					class="btn btn-outline h-8 w-full justify-center gap-2 px-2 text-xs transition-colors hover:border-red-500/50 hover:text-red-400"
				>
					<Icon name="logout" size={16} />
					<span>Keluar</span>
				</button>
			</form>
		</div>
	</div>
</aside>
