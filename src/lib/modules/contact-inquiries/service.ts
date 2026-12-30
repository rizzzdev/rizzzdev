import type { InquiryStatus } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ContactInquiryRepository } from './repository';
import type { ContactInquiryRecord } from './types';
import type { CreateContactInquiryInput, UpdateInquiryStatusInput } from './dto';

export class ContactInquiryService {
	constructor(private readonly contactInquiryRepository: ContactInquiryRepository) {}

	async listInquiries(statusFilter?: InquiryStatus): Promise<ContactInquiryRecord[]> {
		return this.contactInquiryRepository.listAll(statusFilter);
	}

	async getInquiryById(inquiryId: string): Promise<ContactInquiryRecord> {
		const inquiryRecord = await this.contactInquiryRepository.findById(inquiryId);
		if (!inquiryRecord) {
			throw new Error(`Pesan inquiry dengan ID ${inquiryId} tidak ditemukan.`);
		}
		return inquiryRecord;
	}

	async getUnreadCount(): Promise<number> {
		return this.contactInquiryRepository.countUnread();
	}

	async submitInquiry(input: CreateContactInquiryInput): Promise<ContactInquiryRecord> {
		return this.contactInquiryRepository.create(input);
	}

	async updateInquiryStatus(
		inquiryId: string,
		input: UpdateInquiryStatusInput,
		actorId: string
	): Promise<ContactInquiryRecord> {
		return this.contactInquiryRepository.updateStatus(inquiryId, input, actorId);
	}

	async deleteInquiry(inquiryId: string, actorId: string): Promise<void> {
		return this.contactInquiryRepository.softDelete(inquiryId, actorId);
	}

	async deleteInquiriesBulk(inquiryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.contactInquiryRepository.softDeleteMany(inquiryIds, actorId);
	}
}
