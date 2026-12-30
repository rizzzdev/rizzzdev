import type { Lang } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ServiceRecord } from './types';
import type { CreateServiceInput, UpdateServiceInput } from './dto';

export interface ServicePort {
	listActive(targetLanguage?: Lang): Promise<ServiceRecord[]>;
	findById(serviceId: string): Promise<ServiceRecord | null>;
	findBySlug(slug: string, targetLanguage: Lang): Promise<ServiceRecord | null>;
	create(input: CreateServiceInput, actorId: string): Promise<ServiceRecord>;
	update(serviceId: string, input: UpdateServiceInput, actorId: string): Promise<ServiceRecord>;
	softDelete(serviceId: string, actorId: string): Promise<void>;
	softDeleteMany(serviceIds: string[], actorId: string): Promise<BulkDeleteResult>;
}
