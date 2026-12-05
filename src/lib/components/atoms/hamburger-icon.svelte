<script lang="ts">
	interface HamburgerIconProperties {
		isOpen?: boolean;
		class?: string;
	}

	let { isOpen = false, class: className = '' }: HamburgerIconProperties = $props();
</script>

<span class="relative block size-5 {className}" aria-hidden="true">
	<span
		class="absolute inset-x-0 h-px bg-current transition-all duration-300 {isOpen
			? 'top-2.5 rotate-45'
			: 'top-1'}"
	></span>
	<span
		class="absolute inset-x-0 top-2.5 h-px bg-current transition-opacity duration-300 {isOpen
			? 'opacity-0'
			: 'opacity-100'}"
	></span>
	<span
		class="absolute inset-x-0 h-px bg-current transition-all duration-300 {isOpen
			? 'top-2.5 -rotate-45'
			: 'top-4'}"
	></span>
</span>
