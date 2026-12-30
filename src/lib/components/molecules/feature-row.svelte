<script lang="ts">
	let { num, text }: { num: string; text: string } = $props();
</script>

<div
	class="card flex items-start gap-4 p-5 transition-colors duration-300 hover:border-line-strong sm:gap-6 sm:p-6"
>
	<b class="outline-num min-w-12 font-mono text-outline-sm" aria-hidden="true">{num}</b>
	<span class="text-note text-ink-mute">{text}</span>
</div>
