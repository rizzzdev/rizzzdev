<script lang="ts">
	let { name, role, delay = 0 }: { name: string; role: string; delay?: number } = $props();
</script>

<li class="card-lift card flex w-fit flex-col gap-2 p-4" data-reveal data-reveal-delay={delay}>
	<b class="font-mono text-caption font-semibold">{name}</b>
	<span class="font-mono text-micro tracking-hairline text-ink-mute uppercase">{role}</span>
</li>
