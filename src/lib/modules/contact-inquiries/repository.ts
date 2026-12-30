import type { InquiryStatus } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ContactInquiryPort } from './port';
import type { ContactInquiryRecord } from './types';
import type { CreateContactInquiryInput, UpdateInquiryStatusInput } from './dto';

export class ContactInquiryRepository {
	constructor(private readonly contactInquiryAdapter: ContactInquiryPort) {}

	listAll(statusFilter?: InquiryStatus): Promise<ContactInquiryRecord[]> {
		return this.contactInquiryAdapter.listAll(statusFilter);
	}

	findById(inquiryId: string): Promise<ContactInquiryRecord | null> {
		return this.contactInquiryAdapter.findById(inquiryId);
	}

	countUnread(): Promise<number> {
		return this.contactInquiryAdapter.countUnread();
	}

	create(input: CreateContactInquiryInput): Promise<ContactInquiryRecord> {
		return this.contactInquiryAdapter.create(input);
	}

	updateStatus(
		inquiryId: string,
		input: UpdateInquiryStatusInput,
		actorId: string
	): Promise<ContactInquiryRecord> {
		return this.contactInquiryAdapter.updateStatus(inquiryId, input, actorId);
	}

	softDelete(inquiryId: string, actorId: string): Promise<void> {
		return this.contactInquiryAdapter.softDelete(inquiryId, actorId);
	}

	softDeleteMany(inquiryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.contactInquiryAdapter.softDeleteMany(inquiryIds, actorId);
	}
}
