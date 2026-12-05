import type { InquiryStatus } from '$lib/db';
import type { ContactInquiryRecord } from './types';
import type { CreateContactInquiryInput, UpdateInquiryStatusInput } from './dto';

export interface ContactInquiryPort {
	listAll(statusFilter?: InquiryStatus): Promise<ContactInquiryRecord[]>;
	findById(inquiryId: string): Promise<ContactInquiryRecord | null>;
	countUnread(): Promise<number>;
	create(input: CreateContactInquiryInput): Promise<ContactInquiryRecord>;
	updateStatus(
		inquiryId: string,
		input: UpdateInquiryStatusInput,
		actorId: string
	): Promise<ContactInquiryRecord>;
	softDelete(inquiryId: string, actorId: string): Promise<void>;
}
