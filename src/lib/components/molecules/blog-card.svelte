<script lang="ts">
	import { resolve } from '$app/paths';
	import { Icon, Badge, Thumb } from '$lib/components';
	import { content, hrefFor, lang, postCategoryName } from '$lib/features/cms';
	import { estimateReadingMinutes } from '$lib/features/blog';
	import {
		formatDisplayDate,
		resolvePrimaryThumbnail,
		type Post
	} from '$lib/data';

	let { post, delay = 0 }: { post: Post; delay?: number } = $props();

	const href = $derived(resolve(hrefFor(post)));
	const formattedDate = $derived(formatDisplayDate(post.date, lang.value));
	const readingMinutes = $derived(estimateReadingMinutes(post.body));
	const primaryThumbnail = $derived(resolvePrimaryThumbnail(post));
</script>

<article class="card-lift group card flex flex-col" data-reveal data-reveal-delay={delay}>
	<a class="aspect-art block overflow-hidden" {href} aria-label={post.title}>
		<Thumb path={primaryThumbnail} title={post.title} meta={postCategoryName(post.category)} />
	</a>
	<div class="flex flex-col gap-4 p-6">
		<div class="flex items-center justify-between gap-3">
			<Badge pill>{postCategoryName(post.category)}</Badge>
			<span class="font-mono text-meta tracking-mono text-ink-mute">
				{formattedDate} · {lang.value === 'id' ? `${readingMinutes} mnt` : `${readingMinutes} min`}
			</span>
		</div>
		<h3 class="card-title leading-snug">
			<a {href} class="transition-colors duration-300 hover:text-ink-mute">{post.title}</a>
		</h3>
		<p class="text-caption text-ink-mute">{post.excerpt}</p>
		<a
			{href}
			class="mt-auto inline-flex items-center gap-2 font-mono text-meta font-semibold tracking-mono-sm text-ink-soft uppercase transition-colors duration-300 hover:text-ink"
		>
			<span>{content.ui.blogReadArticle}</span>
			<Icon
				name="arrow-up-right"
				size={14}
				class="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
			/>
		</a>
	</div>
</article>
