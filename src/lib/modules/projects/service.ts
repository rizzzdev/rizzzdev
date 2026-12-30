import type { Lang } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ProjectRepository } from './repository';
import type { ProjectRecord } from './types';
import type { CreateProjectInput, UpdateProjectInput } from './dto';

export class ProjectService {
	constructor(private readonly projectRepository: ProjectRepository) {}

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
		return this.projectRepository.create(input, actorId);
	}

	async updateProject(
		projectId: string,
		input: UpdateProjectInput,
		actorId: string
	): Promise<ProjectRecord> {
		return this.projectRepository.update(projectId, input, actorId);
	}

	async toggleSelected(projectId: string, actorId: string): Promise<ProjectRecord> {
		return this.projectRepository.toggleSelected(projectId, actorId);
	}

	async deleteProject(projectId: string, actorId: string): Promise<void> {
		return this.projectRepository.softDelete(projectId, actorId);
	}

	async deleteProjectsBulk(projectIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.projectRepository.softDeleteMany(projectIds, actorId);
	}
}
