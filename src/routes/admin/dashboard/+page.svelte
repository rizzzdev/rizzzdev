<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import { Badge, Button, Icon, StatCard } from '$lib/components/atoms';
	import { formatToWIB } from '$lib/modules/shared';

	interface PageProperties {
		data: PageData;
	}

	let { data }: PageProperties = $props();
</script>

<svelte:head>
	<title>Dashboard — Admin CMS rizzzdev</title>
</svelte:head>

<div class="flex flex-col gap-8 p-6">
	<!-- Page Header with Live Status Indicator -->
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-ink">Dashboard Workspace</h1>
			<p class="mt-1 text-xs text-ink-mute">
				Pusat kendali konten portofolio, interaksi klien, performa traffic, dan jalan pintas manajemen CMS.
			</p>
		</div>

		<div class="flex items-center gap-2">
			<div
				class="flex items-center gap-2 border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400"
			>
				<span class="size-2 bg-emerald-400"></span>
				<span class="font-medium">PostgreSQL Online</span>
			</div>
			<Button
				href={resolve('/')}
				target="_blank"
				rel="noreferrer"
				variant="outline"
				class="h-8 text-xs"
			>
				<Icon name="open_in_new" size={14} class="mr-1.5" />
				<span>Website Publik</span>
			</Button>
		</div>
	</div>

	<!-- Core KPI Metrics Stat Cards Grid (Tepat di bawah Title & Subtitle) -->
	<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
		<StatCard
			value={data.statistics.totalVisits}
			label="Total Kunjungan"
			delta="Direct: {data.statistics.directVisits} · Search: {data.statistics.searchVisits} · Ref: {data.statistics.referralVisits}"
		/>
		<StatCard
			value={data.statistics.unreadInquiriesCount}
			label="Pesan Masuk Baru"
			delta="{data.statistics.totalInquiries} total pesan diterima"
		/>
		<StatCard
			value={data.statistics.totalProjects}
			label="Portofolio Proyek"
			delta="{data.statistics.selectedProjectsCount} Selected Project · EN: {data.statistics.projectsEnCount} / ID: {data.statistics.projectsIdCount}"
		/>
		<StatCard
			value={data.statistics.totalServices}
			label="Layanan Profesional"
			delta="Bilingual EN: {data.statistics.servicesEnCount} · ID: {data.statistics.servicesIdCount}"
		/>
		<StatCard
			value={data.statistics.totalPosts}
			label="Artikel Blog"
			delta="Bilingual EN: {data.statistics.postsEnCount} · ID: {data.statistics.postsIdCount}"
		/>
	</div>

	<!-- Jalan Pintas Aksi Cepat (Quick Action Shortcuts Toolbar) -->
	<div class="card flex flex-col gap-3 border border-line bg-surface p-4">
		<div class="flex items-center justify-between">
			<span class="font-mono text-xs font-semibold uppercase tracking-wider text-ink-mute">
				Jalan Pintas Aksi Cepat (Quick Actions)
			</span>
			<span class="text-[11px] text-ink-mute">Akses instan seluruh modul CMS</span>
		</div>

		<div class="flex flex-wrap items-center gap-2">
			<a
				href={resolve('/admin/services')}
				class="flex items-center gap-2 border border-line-soft bg-surface-2 px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line hover:bg-surface"
			>
				<Icon name="add" size={16} />
				<span>+ Tambah Layanan</span>
			</a>
			<a
				href={resolve('/admin/projects')}
				class="flex items-center gap-2 border border-line-soft bg-surface-2 px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line hover:bg-surface"
			>
				<Icon name="add" size={16} />
				<span>+ Tambah Proyek Portofolio</span>
			</a>
			<a
				href={resolve('/admin/posts')}
				class="flex items-center gap-2 border border-line-soft bg-surface-2 px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line hover:bg-surface"
			>
				<Icon name="add" size={16} />
				<span>+ Tulis Artikel Blog</span>
			</a>
			<a
				href={resolve('/admin/master-data')}
				class="flex items-center gap-2 border border-line-soft bg-surface-2 px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line hover:bg-surface"
			>
				<Icon name="database" size={16} />
				<span>Master Data ({data.statistics.totalTechStacks} Tech)</span>
			</a>
			<a
				href={resolve('/admin/inquiries')}
				class="flex items-center gap-2 border border-line-soft bg-surface-2 px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line hover:bg-surface"
			>
				<Icon name="mail" size={16} />
				<span>Inbox Pesan</span>
				{#if data.statistics.unreadInquiriesCount > 0}
					<Badge variant="solid" class="bg-blue-500/20 px-1.5 py-0.5 text-[10px] text-blue-300">
						{data.statistics.unreadInquiriesCount} Baru
					</Badge>
				{/if}
			</a>
			<a
				href={resolve('/admin/analytics')}
				class="flex items-center gap-2 border border-line-soft bg-surface-2 px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line hover:bg-surface"
			>
				<Icon name="insights" size={16} />
				<span>Traffic Analytics</span>
			</a>
			<a
				href={resolve('/admin/audit-log')}
				class="flex items-center gap-2 border border-line-soft bg-surface-2 px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line hover:bg-surface"
			>
				<Icon name="history" size={16} />
				<span>Jejak Audit</span>
			</a>
		</div>
	</div>

	<!-- Bilingual Content Health Bar Card -->
	<div class="card flex flex-col gap-4 border border-line bg-surface p-5">
		<div class="flex items-center justify-between">
			<div class="flex items-center gap-2">
				<Icon name="language" size={18} class="text-ink" />
				<h2 class="text-sm font-semibold text-ink">Distribusi &amp; Kelengkapan Bahasa Konten</h2>
			</div>
			<span class="text-xs text-ink-mute">Sinkronisasi EN &amp; ID</span>
		</div>

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<div class="flex flex-col gap-1.5 border border-line-soft bg-surface-2/40 p-3">
				<div class="flex justify-between text-xs">
					<span class="text-ink font-medium">Layanan (Services)</span>
					<span class="font-mono text-ink-mute">
						EN: {data.statistics.servicesEnCount} | ID: {data.statistics.servicesIdCount}
					</span>
				</div>
				<div class="flex h-2 overflow-hidden bg-surface-2">
					<div
						class="bg-blue-500"
						style="width: {(data.statistics.servicesEnCount / (data.statistics.totalServices || 1)) * 100}%"
					></div>
					<div
						class="bg-emerald-500"
						style="width: {(data.statistics.servicesIdCount / (data.statistics.totalServices || 1)) * 100}%"
					></div>
				</div>
			</div>

			<div class="flex flex-col gap-1.5 border border-line-soft bg-surface-2/40 p-3">
				<div class="flex justify-between text-xs">
					<span class="text-ink font-medium">Proyek (Projects)</span>
					<span class="font-mono text-ink-mute">
						EN: {data.statistics.projectsEnCount} | ID: {data.statistics.projectsIdCount}
					</span>
				</div>
				<div class="flex h-2 overflow-hidden bg-surface-2">
					<div
						class="bg-blue-500"
						style="width: {(data.statistics.projectsEnCount / (data.statistics.totalProjects || 1)) * 100}%"
					></div>
					<div
						class="bg-emerald-500"
						style="width: {(data.statistics.projectsIdCount / (data.statistics.totalProjects || 1)) * 100}%"
					></div>
				</div>
			</div>

			<div class="flex flex-col gap-1.5 border border-line-soft bg-surface-2/40 p-3">
				<div class="flex justify-between text-xs">
					<span class="text-ink font-medium">Artikel (Blog Posts)</span>
					<span class="font-mono text-ink-mute">
						EN: {data.statistics.postsEnCount} | ID: {data.statistics.postsIdCount}
					</span>
				</div>
				<div class="flex h-2 overflow-hidden bg-surface-2">
					<div
						class="bg-blue-500"
						style="width: {(data.statistics.postsEnCount / (data.statistics.totalPosts || 1)) * 100}%"
					></div>
					<div
						class="bg-emerald-500"
						style="width: {(data.statistics.postsIdCount / (data.statistics.totalPosts || 1)) * 100}%"
					></div>
				</div>
			</div>
		</div>
	</div>

	<!-- 2-Column Activity and Recent Data Section -->
	<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
		<!-- Left Column: Recent Contact Inquiries -->
		<div class="card flex flex-col border border-line bg-surface">
			<div class="border-line/60 flex items-center justify-between border-b p-4">
				<div class="flex items-center gap-2">
					<Icon name="mail" size={18} class="text-ink" />
					<h2 class="text-sm font-semibold text-ink">Pesan Masuk Terbaru</h2>
				</div>
				<a
					href={resolve('/admin/inquiries')}
					class="text-xs text-ink-mute transition-colors hover:text-ink"
				>
					Buka Inbox ({data.statistics.totalInquiries}) →
				</a>
			</div>

			<div class="divide-line/40 flex flex-col divide-y p-4">
				{#if data.recentInquiries.length === 0}
					<p class="py-6 text-center text-xs text-ink-mute">Belum ada pesan masuk.</p>
				{:else}
					{#each data.recentInquiries as inquiryItem (inquiryItem.id)}
						<div class="flex items-start justify-between py-3">
							<div class="flex flex-col gap-0.5">
								<div class="flex items-center gap-2">
									<span class="text-sm font-medium text-ink">{inquiryItem.name}</span>
									<span class="font-mono text-xs text-ink-mute">({inquiryItem.email})</span>
								</div>
								<span class="text-xs text-ink-mute truncate max-w-sm">{inquiryItem.subject}</span>
								<span class="font-mono text-[10px] text-ink-mute">
									{formatToWIB(inquiryItem.createdAt)}
								</span>
							</div>
							<Badge
								variant={inquiryItem.status === 'NEW' ? 'solid' : 'outline'}
								class="text-[10px] uppercase {inquiryItem.status === 'NEW'
									? 'bg-blue-500/20 text-blue-300 font-bold'
									: 'text-ink-mute'}"
							>
								{inquiryItem.status}
							</Badge>
						</div>
					{/each}
				{/if}
			</div>
		</div>

		<!-- Right Column: Recent Audit Activity Logs -->
		<div class="card flex flex-col border border-line bg-surface">
			<div class="border-line/60 flex items-center justify-between border-b p-4">
				<div class="flex items-center gap-2">
					<Icon name="history" size={18} class="text-ink" />
					<h2 class="text-sm font-semibold text-ink">Jejak Aktivitas &amp; Audit Terbaru</h2>
				</div>
				<a
					href={resolve('/admin/audit-log')}
					class="text-xs text-ink-mute transition-colors hover:text-ink"
				>
					Lihat Seluruh Log →
				</a>
			</div>

			<div class="divide-line/40 flex flex-col divide-y p-4">
				{#if data.recentAuditLogs.length === 0}
					<p class="py-6 text-center text-xs text-ink-mute">Belum ada jejak audit.</p>
				{:else}
					{#each data.recentAuditLogs as auditItem (auditItem.id)}
						<div class="flex items-center justify-between py-3">
							<div class="flex flex-col gap-0.5">
								<div class="flex items-center gap-2">
									<Badge
										variant="outline"
										class="font-mono text-[10px] uppercase {auditItem.action === 'CREATE'
											? 'border-emerald-500/50 text-emerald-400'
											: auditItem.action === 'UPDATE'
												? 'border-sky-500/50 text-sky-400'
												: 'border-red-500/50 text-red-400'}"
									>
										{auditItem.action}
									</Badge>
									<span class="text-xs font-semibold text-ink">{auditItem.entityType}</span>
								</div>
								<span class="font-mono text-[10px] text-ink-mute">
									Pelaku: <strong class="text-ink">{auditItem.actorId}</strong> · {formatToWIB(auditItem.createdAt)}
								</span>
							</div>

							<div class="text-right font-mono text-xs text-ink-mute">
								ID: {auditItem.entityId.slice(0, 8)}…
							</div>
						</div>
					{/each}
				{/if}
			</div>
		</div>
	</div>

	<!-- Recent Projects & Blog Posts Grid -->
	<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
		<!-- Recent Projects -->
		<div class="card flex flex-col border border-line bg-surface">
			<div class="border-line/60 flex items-center justify-between border-b p-4">
				<div class="flex items-center gap-2">
					<Icon name="work" size={18} class="text-ink" />
					<h2 class="text-sm font-semibold text-ink">Portofolio Terkini</h2>
				</div>
				<a
					href={resolve('/admin/projects')}
					class="text-xs text-ink-mute transition-colors hover:text-ink"
				>
					Kelola Proyek ({data.statistics.totalProjects}) →
				</a>
			</div>

			<div class="divide-line/40 flex flex-col divide-y p-4">
				{#each data.recentProjects as projectRecord (projectRecord.id)}
					<div class="flex items-center justify-between py-2.5">
						<div class="flex flex-col">
							<span class="text-xs font-semibold text-ink">{projectRecord.title}</span>
							<span class="text-[11px] text-ink-mute">
								/{projectRecord.slug} · Kategori: {projectRecord.category || '-'} ({projectRecord.lang})
							</span>
						</div>
						<div class="flex items-center gap-2">
							{#if projectRecord.selected}
								<Badge variant="solid" class="bg-emerald-500/20 text-[10px] text-emerald-300">
									Selected ★
								</Badge>
							{/if}
							<a
								href={resolve('/admin/projects')}
								class="px-2 py-1 text-xs text-ink-mute hover:bg-surface-2 hover:text-ink transition-colors"
							>
								Edit
							</a>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<!-- Recent Posts -->
		<div class="card flex flex-col border border-line bg-surface">
			<div class="border-line/60 flex items-center justify-between border-b p-4">
				<div class="flex items-center gap-2">
					<Icon name="article" size={18} class="text-ink" />
					<h2 class="text-sm font-semibold text-ink">Artikel Blog Terkini</h2>
				</div>
				<a
					href={resolve('/admin/posts')}
					class="text-xs text-ink-mute transition-colors hover:text-ink"
				>
					Kelola Artikel ({data.statistics.totalPosts}) →
				</a>
			</div>

			<div class="divide-line/40 flex flex-col divide-y p-4">
				{#each data.recentPosts as postRecord (postRecord.id)}
					<div class="flex items-center justify-between py-2.5">
						<div class="flex flex-col">
							<span class="text-xs font-semibold text-ink">{postRecord.title}</span>
							<span class="text-[11px] text-ink-mute">
								/{postRecord.slug} · {postRecord.category || '-'} ({postRecord.lang})
							</span>
						</div>
						<a
							href={resolve('/admin/posts')}
							class="px-2 py-1 text-xs text-ink-mute hover:bg-surface-2 hover:text-ink transition-colors"
						>
							Edit
						</a>
					</div>
				{/each}
			</div>
		</div>
	</div>
</div>
