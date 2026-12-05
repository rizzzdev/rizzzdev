import type { InquiryStatus, Lang } from '$lib/db';

export interface CreateContactInquiryInput {
	name: string;
	email: string;
	subject: string;
	message: string;
	lang?: Lang;
	ipAddress?: string;
	userAgent?: string;
}

export interface UpdateInquiryStatusInput {
	status: InquiryStatus;
}
