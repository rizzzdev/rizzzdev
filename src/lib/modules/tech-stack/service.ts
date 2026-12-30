import type { BulkDeleteResult } from '$lib/modules/shared';
import type { TechStackRepository } from './repository';
import type { CreateTechStackInput, UpdateTechStackInput } from './dto';
import type { TechStackRecord } from './types';

export class TechStackService {
	constructor(private readonly techStackRepository: TechStackRepository) {}

	listActiveTechStacks(): Promise<TechStackRecord[]> {
		return this.techStackRepository.listActive();
	}

	listActive(): Promise<TechStackRecord[]> {
		return this.techStackRepository.listActive();
	}

	createTechStack(input: CreateTechStackInput, actorId: string): Promise<TechStackRecord> {
		return this.techStackRepository.create(input, actorId);
	}

	updateTechStack(
		techStackId: string,
		input: UpdateTechStackInput,
		actorId: string
	): Promise<TechStackRecord> {
		return this.techStackRepository.update(techStackId, input, actorId);
	}

	softDeleteTechStack(techStackId: string, actorId: string): Promise<void> {
		return this.techStackRepository.softDelete(techStackId, actorId);
	}

	deleteTechStack(techStackId: string, actorId: string): Promise<void> {
		return this.techStackRepository.softDelete(techStackId, actorId);
	}

	deleteTechStacksBulk(techStackIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.techStackRepository.softDeleteMany(techStackIds, actorId);
	}
}
