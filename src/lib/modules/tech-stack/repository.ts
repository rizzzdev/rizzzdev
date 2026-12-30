import type { BulkDeleteResult } from '$lib/modules/shared';
import type { TechStackPort } from './port';
import type { TechStackRecord } from './types';
import type { CreateTechStackInput, UpdateTechStackInput } from './dto';

export class TechStackRepository {
	constructor(private readonly techStackAdapter: TechStackPort) {}

	listActive(): Promise<TechStackRecord[]> {
		return this.techStackAdapter.listActive();
	}

	findById(techStackId: string): Promise<TechStackRecord | null> {
		return this.techStackAdapter.findById(techStackId);
	}

	create(input: CreateTechStackInput, actorId: string): Promise<TechStackRecord> {
		return this.techStackAdapter.create(input, actorId);
	}

	update(
		techStackId: string,
		input: UpdateTechStackInput,
		actorId: string
	): Promise<TechStackRecord> {
		return this.techStackAdapter.update(techStackId, input, actorId);
	}

	softDelete(techStackId: string, actorId: string): Promise<void> {
		return this.techStackAdapter.softDelete(techStackId, actorId);
	}

	softDeleteMany(techStackIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.techStackAdapter.softDeleteMany(techStackIds, actorId);
	}
}
