import type { Lang } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ProjectRepository } from './repository';
import type { ProjectRecord } from './types';
import type { CreateProjectInput, UpdateProjectInput } from './dto';

export class ProjectService {
	constructor(private readonly projectRepository: ProjectRepository) {}

	private async ensureSelectedRemains(
		targetLanguage: Lang,
		excludingIds?: Set<string>
	): Promise<void> {
		const activeProjects = await this.projectRepository.listActive(targetLanguage);
		const remainingSelectedCount = activeProjects.filter(
			(projectItem) => projectItem.selected && !excludingIds?.has(projectItem.id)
		).length;

		if (remainingSelectedCount === 0) {
			throw new Error(`Minimal harus ada 1 Selected Project untuk bahasa ${targetLanguage}.`);
		}
	}

	private async hasSelectedProject(targetLanguage: Lang, excludingId?: string): Promise<boolean> {
		const activeProjects = await this.projectRepository.listActive(targetLanguage);
		return activeProjects.some(
			(projectItem) => projectItem.id !== excludingId && projectItem.selected
		);
	}

	async listActiveProjects(targetLanguage?: Lang, categorySlug?: string): Promise<ProjectRecord[]> {
		return this.projectRepository.listActive(targetLanguage, categorySlug);
	}

	async listSelectedProjects(targetLanguage?: Lang): Promise<ProjectRecord[]> {
		return this.projectRepository.listSelected(targetLanguage);
	}

	async getProjectById(projectId: string): Promise<ProjectRecord> {
		const projectRecord = await this.projectRepository.findById(projectId);
		if (!projectRecord) {
			throw new Error(`Proyek dengan ID ${projectId} tidak ditemukan.`);
		}
		return projectRecord;
	}

	async findProjectBySlug(slug: string, targetLanguage: Lang): Promise<ProjectRecord | null> {
		return this.projectRepository.findBySlug(slug, targetLanguage);
	}

	async getProjectBySlug(slug: string, targetLanguage: Lang): Promise<ProjectRecord> {
		const projectRecord = await this.projectRepository.findBySlug(slug, targetLanguage);
		if (!projectRecord) {
			throw new Error(`Proyek dengan slug ${slug} (${targetLanguage}) tidak ditemukan.`);
		}
		return projectRecord;
	}

	async createProject(input: CreateProjectInput, actorId: string): Promise<ProjectRecord> {
		const hasSelected = await this.hasSelectedProject(input.lang);
		const effectiveInput: CreateProjectInput = !hasSelected ? { ...input, selected: true } : input;
		return this.projectRepository.create(effectiveInput, actorId);
	}

	async updateProject(
		projectId: string,
		input: UpdateProjectInput,
		actorId: string
	): Promise<ProjectRecord> {
		const existing = await this.getProjectById(projectId);
		const isMovingLanguage = input.lang !== undefined && input.lang !== existing.lang;

		if (existing.selected && (input.selected === false || isMovingLanguage)) {
			await this.ensureSelectedRemains(existing.lang, new Set([projectId]));
		}

		let effectiveInput = input;
		if (isMovingLanguage && input.lang) {
			const targetHasSelected = await this.hasSelectedProject(input.lang, projectId);
			if (!targetHasSelected && input.selected !== true) {
				effectiveInput = { ...input, selected: true };
			}
		}

		return this.projectRepository.update(projectId, effectiveInput, actorId);
	}

	async toggleSelected(projectId: string, actorId: string): Promise<ProjectRecord> {
		const existing = await this.getProjectById(projectId);
		if (existing.selected) {
			await this.ensureSelectedRemains(existing.lang, new Set([projectId]));
		}
		return this.projectRepository.toggleSelected(projectId, actorId);
	}

	async deleteProject(projectId: string, actorId: string): Promise<void> {
		const existing = await this.projectRepository.findById(projectId);
		if (existing?.selected) {
			await this.ensureSelectedRemains(existing.lang, new Set([projectId]));
		}
		return this.projectRepository.softDelete(projectId, actorId);
	}

	async deleteProjectsBulk(projectIds: string[], actorId: string): Promise<BulkDeleteResult> {
		if (projectIds.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const allActive = await this.projectRepository.listActive();
		const idSet = new Set(projectIds);
		const failingLanguages: Lang[] = [];

		for (const targetLanguage of ['EN', 'ID'] as const) {
			const activeInLang = allActive.filter((item) => item.lang === targetLanguage);
			const touchesLang = activeInLang.some((item) => idSet.has(item.id));
			if (!touchesLang) continue;

			const remainingSelected = activeInLang.filter(
				(item) => item.selected && !idSet.has(item.id)
			).length;
			if (remainingSelected === 0) {
				failingLanguages.push(targetLanguage);
			}
		}

		if (failingLanguages.length > 0) {
			throw new Error(
				`Minimal harus ada 1 Selected Project untuk bahasa ${failingLanguages.join(' & ')}.`
			);
		}

		return this.projectRepository.softDeleteMany(projectIds, actorId);
	}
}
