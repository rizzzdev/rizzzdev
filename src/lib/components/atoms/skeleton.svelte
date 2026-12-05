<script lang="ts">
	interface SkeletonProperties {
		width?: string;
		height?: string;
		rounded?: string;
		class?: string;
	}

	let {
		width = '100%',
		height = '1rem',
		rounded = '',
		class: className = ''
	}: SkeletonProperties = $props();
</script>

<div
	class="animate-pulse bg-white/10 dark:bg-white/5 {rounded} {className}"
	style="width: {width}; height: {height};"
	aria-hidden="true"
></div>
