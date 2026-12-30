<script lang="ts">
	import { AdminVisitors, StatCard } from '$lib/components';
	import { fetchInquiries, type InquiryItem } from '$lib/features/analytics';
	import type { AdminSession } from '$lib/features/api';
	import type { ContentState } from '$lib/features/cms';

	interface AdminDashboardProps {
		session: AdminSession;
		content: ContentState;
		techStacksCount: number;
		postCategoriesCount: number;
		projectCategoriesCount: number;
	}

	let {
		session,
		content,
		techStacksCount,
		postCategoriesCount,
		projectCategoriesCount
	}: AdminDashboardProps = $props();

	let inquiries = $state<InquiryItem[]>([]);
	let inquiriesTotal = $state(0);

	$effect(() => {
		void fetchInquiries(session, 1, 100).then((result) => {
			if (result) {
				inquiries = result.items;
				inquiriesTotal = result.total;
			}
		});
	});

	const newInquiries = $derived(inquiries.filter((item) => item.status === 'new').length);

	/** Breakdown jumlah project per kategori (slug) — data konten lokal. */
	const projectBreakdown = $derived.by(() => {
		const counts: Record<string, number> = {};
		for (const project of content.projects) {
			counts[project.category] = (counts[project.category] ?? 0) + 1;
		}
		return Object.entries(counts).map(([category, count]) => `${count} ${category}`);
	});

	const projectBreakdownText = $derived(
		projectBreakdown.length > 0 ? projectBreakdown.join(' · ') : 'no projects'
	);

	/** Jumlah proyek yang ditandai selected (tab Selected admin — beranda & CV). */
	const selectedCount = $derived(
		content.projects.filter((project) => project.selected === true).length
	);

	const inquiryMetaText = $derived(
		`${newInquiries} new · ${inquiriesTotal - newInquiries} handled`
	);
</script>

<div>
	<div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
		<StatCard label="Services" value={String(content.services.length)} meta="active services" />
		<StatCard
			label="Projects"
			value={String(content.projects.length)}
			meta={`${selectedCount} selected · ${projectBreakdownText}`}
		/>
		<StatCard label="Blog Posts" value={String(content.posts.length)} meta="published articles" />
		<StatCard
			label="Contact Inquiries"
			value={String(inquiriesTotal)}
			meta={inquiryMetaText}
			accent={newInquiries > 0}
		/>
	</div>

	<div class="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
		<StatCard label="Tech Stacks" value={String(techStacksCount)} meta="marquee + stack i trust" />
		<StatCard label="Post Categories" value={String(postCategoriesCount)} meta="blog taxonomy" />
		<StatCard
			label="Project Categories"
			value={String(projectCategoriesCount)}
			meta="project taxonomy"
		/>
		<StatCard label="Languages" value="2" meta="EN · ID" />
	</div>

	<div class="mt-12">
		<AdminVisitors {session} />
	</div>
</div>
