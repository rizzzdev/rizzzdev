import type { Lang } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ServicePort } from './port';
import type { ServiceRecord } from './types';
import type { CreateServiceInput, UpdateServiceInput } from './dto';

export class ServiceRepository {
	constructor(private readonly serviceAdapter: ServicePort) {}

	listActive(targetLanguage?: Lang): Promise<ServiceRecord[]> {
		return this.serviceAdapter.listActive(targetLanguage);
	}

	findById(serviceId: string): Promise<ServiceRecord | null> {
		return this.serviceAdapter.findById(serviceId);
	}

	findBySlug(slug: string, targetLanguage: Lang): Promise<ServiceRecord | null> {
		return this.serviceAdapter.findBySlug(slug, targetLanguage);
	}

	create(input: CreateServiceInput, actorId: string): Promise<ServiceRecord> {
		return this.serviceAdapter.create(input, actorId);
	}

	update(serviceId: string, input: UpdateServiceInput, actorId: string): Promise<ServiceRecord> {
		return this.serviceAdapter.update(serviceId, input, actorId);
	}

	softDelete(serviceId: string, actorId: string): Promise<void> {
		return this.serviceAdapter.softDelete(serviceId, actorId);
	}

	softDeleteMany(serviceIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.serviceAdapter.softDeleteMany(serviceIds, actorId);
	}
}
