<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { LayoutData } from './$types';
	import { AdminHeader, AdminSidebar } from '$lib/components/organisms';

	interface LayoutProperties {
		data: LayoutData;
		children: Snippet;
	}

	let { data, children }: LayoutProperties = $props();
</script>

<div class="bg-base text-ink flex min-h-screen">
	<AdminSidebar
		unreadInquiriesCount={data.unreadInquiriesCount}
		username={data.authenticatedSession?.username ?? 'admin'}
	/>
	<div class="flex min-w-0 flex-1 flex-col">
		<AdminHeader />
		<main class="flex-1 overflow-y-auto">
			{@render children()}
		</main>
	</div>
</div>
