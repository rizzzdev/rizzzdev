<script lang="ts">
	import { SectionHeader, CopyText, TechCard, Stat } from '$lib/components';
	import { content, master } from '$lib/features/cms';
	import { resolveAboutStats } from '$lib/features/portfolio';

	const visibleStats = $derived(resolveAboutStats(content.site.stats, content.projects.length));
</script>

<section id="about" class="section">
	<div class="container-lux">
		<div class="grid grid-cols-1 items-start gap-12 lg:grid-cols-about lg:gap-16">
			<div>
				<div data-reveal>
					<SectionHeader eyebrow={content.copy.eyebrowAbout}>
						<CopyText text={content.copy.titleAbout} />
					</SectionHeader>
				</div>

				<p class="font-serif text-compact tracking-title" data-reveal data-reveal-delay={200}>
					<CopyText text={content.copy.aboutPhilosophy} />
				</p>

				<p class="mt-6 max-w-md text-ink lg:max-w-2xl" data-reveal data-reveal-delay={260}>
					{content.copy.aboutIntro}
				</p>

				<p class="mt-4 max-w-md text-ink-mute lg:max-w-2xl" data-reveal data-reveal-delay={320}>
					{content.copy.aboutBody}
				</p>

				<div class="mt-8 flex flex-wrap gap-4" data-reveal data-reveal-delay={360}>
					{#each visibleStats as stat (stat.label)}
						<Stat value={stat.value} label={stat.label} />
					{/each}
				</div>
			</div>

			<div>
				<div data-reveal data-reveal-delay={120}>
					<SectionHeader eyebrow={content.copy.eyebrowToolchain} compact level="h3">
						<CopyText text={content.copy.titleStack} />
					</SectionHeader>
				</div>

				<ul class="mt-8 flex flex-wrap gap-4">
					{#each master.techStacks as tech, index (tech.slug)}
						<TechCard name={tech.name} role={tech.role ?? ''} delay={index * 60} />
					{/each}
				</ul>
			</div>
		</div>

		<div class="mt-12 lg:mt-16" data-reveal>
			<SectionHeader eyebrow={content.copy.eyebrowHowWork} compact level="h3">
				<CopyText text={content.copy.titleHowWork} />
			</SectionHeader>

			<ul class="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
				{#each content.copy.howWorkSteps as step (step.num)}
					<li class="card p-8">
						<span class="font-mono text-micro font-semibold tracking-label text-ink-mute">
							{step.num}
						</span>
						<h4 class="card-title mt-4">{step.title}</h4>
						<p class="mt-2 text-note text-ink-mute">{step.text}</p>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>
