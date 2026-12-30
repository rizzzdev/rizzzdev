import type { BulkDeleteResult } from '$lib/modules/shared';
import type { TechStackRecord } from './types';
import type { CreateTechStackInput, UpdateTechStackInput } from './dto';

export interface TechStackPort {
	listActive(): Promise<TechStackRecord[]>;
	findById(techStackId: string): Promise<TechStackRecord | null>;
	create(input: CreateTechStackInput, actorId: string): Promise<TechStackRecord>;
	update(
		techStackId: string,
		input: UpdateTechStackInput,
		actorId: string
	): Promise<TechStackRecord>;
	softDelete(techStackId: string, actorId: string): Promise<void>;
	softDeleteMany(techStackIds: string[], actorId: string): Promise<BulkDeleteResult>;
}
