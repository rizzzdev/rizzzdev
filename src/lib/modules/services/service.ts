import type { Lang } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ServiceRepository } from './repository';
import type { ServiceRecord } from './types';
import type { CreateServiceInput, UpdateServiceInput } from './dto';

export class ServiceService {
	constructor(private readonly serviceRepository: ServiceRepository) {}

	async listActiveServices(targetLanguage?: Lang): Promise<ServiceRecord[]> {
		return this.serviceRepository.listActive(targetLanguage);
	}

	async getServiceById(serviceId: string): Promise<ServiceRecord> {
		const serviceRecord = await this.serviceRepository.findById(serviceId);
		if (!serviceRecord) {
			throw new Error(`Layanan dengan ID ${serviceId} tidak ditemukan.`);
		}
		return serviceRecord;
	}

	async getServiceBySlug(slug: string, targetLanguage: Lang): Promise<ServiceRecord> {
		const serviceRecord = await this.serviceRepository.findBySlug(slug, targetLanguage);
		if (!serviceRecord) {
			throw new Error(`Layanan dengan slug ${slug} (${targetLanguage}) tidak ditemukan.`);
		}
		return serviceRecord;
	}

	async createService(input: CreateServiceInput, actorId: string): Promise<ServiceRecord> {
		return this.serviceRepository.create(input, actorId);
	}

	async updateService(
		serviceId: string,
		input: UpdateServiceInput,
		actorId: string
	): Promise<ServiceRecord> {
		return this.serviceRepository.update(serviceId, input, actorId);
	}

	async deleteService(serviceId: string, actorId: string): Promise<void> {
		return this.serviceRepository.softDelete(serviceId, actorId);
	}

	async deleteServicesBulk(serviceIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.serviceRepository.softDeleteMany(serviceIds, actorId);
	}
}
