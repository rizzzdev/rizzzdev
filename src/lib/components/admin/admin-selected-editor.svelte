<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '$lib/components';
	import { langHref, projectCategoryName } from '$lib/features/cms';
	import { selectedProjects } from '$lib/features/portfolio';
	import type { Project } from '$lib/data';

	// Proyek dari store CMS (reaktif) — toggle menulis langsung ke
	// `project.selected`, lalu tersimpan lewat tombol Save changes (PUT /content).
	let { projects }: { projects: Project[] } = $props();

	const selectedCount = $derived(projects.filter((project) => project.selected === true).length);
	// Jumlah yang tampil di publik (fallback: semua bila kosong).
	const publicCount = $derived(selectedProjects(projects).length);

	const sorted = $derived([...projects].sort((a, b) => Number(b.year) - Number(a.year)));

	function toggle(project: Project) {
		project.selected = !(project.selected === true);
	}
</script>

<div class="card">
	<div class="flex flex-wrap items-center justify-between gap-4 border-b border-line p-4">
		<div>
			<span class="group-title"> Selected — Projects &amp; CV </span>
			<p class="mt-1 max-w-xl text-ink-mute">
				Proyek yang ditandai <b class="text-ink">Selected</b> tampil di seksi
				<b class="text-ink">Selected Projects</b> halaman utama dan di
				<a
					class="text-ink underline underline-offset-4"
					href={resolve('/cv')}
					target="_blank"
					rel="noopener">/cv</a
				>. Di beranda urut sesuai tab Projects; di CV diurutkan tahun terbaru. Minimal 1 proyek wajib
				ditandai Selected per bahasa.
			</p>
		</div>
		<div class="flex flex-wrap items-center gap-3">
			<span class="font-mono text-micro tracking-hairline text-ink-faint" role="status">
				{selectedCount} of {projects.length} selected
			</span>
			<Button
				href={langHref('/cv')}
				variant="outline"
				target="_blank"
				rel="noopener"
				icon="arrow-up-right"
			>
				Preview CV
			</Button>
		</div>
	</div>

	<div class="flex flex-col gap-2 p-4">
		{#each sorted as project (project.slug)}
			<div class="flex flex-wrap items-center justify-between gap-3 border border-line-soft p-3">
				<label class="flex flex-1 cursor-pointer items-center gap-3">
					<input
						type="checkbox"
						checked={project.selected === true}
						onchange={() => toggle(project)}
						class="size-4 accent-(--text)"
					/>
					<span class="flex flex-col">
						<span class="group-title">
							{project.title || project.slug}
						</span>
						<span class="font-mono text-micro tracking-hairline text-ink-faint">
							{projectCategoryName(project.category)} · {project.year}
						</span>
					</span>
				</label>
				<span
					class="badge badge-pill"
					class:badge-new={project.selected === true}
					aria-label={project.selected === true ? 'Selected' : 'Not selected'}
				>
					<span class="dot" aria-hidden="true"></span>
					{project.selected === true ? 'Selected' : 'Skip'}
				</span>
			</div>
		{/each}

		{#if projects.length === 0}
			<p class="py-8 text-center font-mono text-micro tracking-hairline text-ink-faint">
				Belum ada proyek — tambahkan di tab Projects dulu.
			</p>
		{/if}

		<p class="border-t border-line pt-4 font-mono text-micro tracking-hairline text-ink-faint">
			{publicCount} proyek akan tampil di Selected Projects (beranda) &amp; CV · simpan dengan tombol Save
			changes agar tersimpan ke API.
		</p>
	</div>
</div>
