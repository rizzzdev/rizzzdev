import type { Stat } from '$lib/data';

const PROJECT_STAT_LABELS = new Set(['Projects delivered', 'Proyek selesai']);

/**
 * Sinkronkan statistik About dengan jumlah proyek aktual dari database:
 * mengganti nilai statistik proyek dengan `projectCount`, atau menyembunyikannya
 * bila masih 0 (sebelum Works diisi manual di CMS).
 */
export function resolveAboutStats(siteStats: Stat[], projectCount: number): Stat[] {
	const result: Stat[] = [];
	for (const stat of siteStats) {
		if (PROJECT_STAT_LABELS.has(stat.label)) {
			if (projectCount > 0) {
				result.push({ ...stat, value: String(projectCount) });
			}
			continue;
		}
		result.push(stat);
	}
	return result;
}
