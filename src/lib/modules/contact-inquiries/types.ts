import type { InquiryStatus, Lang } from '$lib/db';

export interface ContactInquiryRecord {
	id: string;
	name: string;
	email: string;
	subject: string;
	message: string;
	status: InquiryStatus;
	lang: Lang;
	ipAddress: string;
	userAgent: string;
	createdAt: Date;
	updatedAt: Date;
	deletedAt: Date | null;
	createdBy: string | null;
	updatedBy: string | null;
	deletedBy: string | null;
}
