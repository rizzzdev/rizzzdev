<script lang="ts">
	interface StatCardProps {
		label: string;
		value: string | number;
		meta?: string;
		delta?: string;
		/** Tandai kartu yang perlu perhatian (mis. inquiry baru) — dot solid. */
		accent?: boolean;
	}

	let { label, value, meta = '', delta = '', accent = false }: StatCardProps = $props();
</script>

<article class="card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-line-strong">
	<div class="flex items-center justify-between gap-2">
		<span class="label-micro">
			{label}
		</span>
		<span class="size-2 {accent ? 'bg-ink' : 'bg-ink-faint'}" aria-hidden="true"
		></span>
	</div>
	<div class="mt-4 font-serif text-5xl leading-none tracking-title">
		<em class="font-bold italic">{value}</em>
	</div>
	{#if meta || delta}
		<p class="mt-2 font-mono text-xs tracking-mono-sm text-ink-faint uppercase">{meta || delta}</p>
	{/if}
</article>
