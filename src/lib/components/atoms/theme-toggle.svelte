<script lang="ts">
	import Icon from './icon.svelte';
	import { themeStore, toggleTheme } from '$lib/features/theme';

	interface ThemeToggleProperties {
		class?: string;
	}

	let { class: className = '' }: ThemeToggleProperties = $props();
	const isLight = $derived(themeStore.value === 'light');
</script>

<button
	type="button"
	class="btn btn-outline size-10 px-0 {className}"
	aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
	aria-pressed={isLight}
	onclick={toggleTheme}
>
	<span class="relative block size-4.5" aria-hidden="true">
		<Icon
			name="sun"
			size={18}
			class="absolute inset-0 transition-all duration-300 {isLight
				? 'rotate-90 opacity-0'
				: 'rotate-0 opacity-100'}"
		/>
		<Icon
			name="moon"
			size={18}
			class="absolute inset-0 transition-all duration-300 {isLight
				? 'rotate-0 opacity-100'
				: '-rotate-90 opacity-0'}"
		/>
	</span>
</button>
