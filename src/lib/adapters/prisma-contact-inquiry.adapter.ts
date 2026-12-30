import { prisma, type ContactInquiry, type InquiryStatus } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	ContactInquiryPort,
	ContactInquiryRecord,
	CreateContactInquiryInput,
	UpdateInquiryStatusInput
} from '$lib/modules/contact-inquiries';

function toContactInquiryRecord(entity: ContactInquiry): ContactInquiryRecord {
	return {
		id: entity.id,
		name: entity.name,
		email: entity.email,
		subject: entity.subject,
		message: entity.message,
		status: entity.status,
		lang: entity.lang,
		ipAddress: entity.ipAddress,
		userAgent: entity.userAgent,
		createdAt: entity.createdAt,
		updatedAt: entity.updatedAt,
		deletedAt: entity.deletedAt,
		createdBy: entity.createdBy,
		updatedBy: entity.updatedBy,
		deletedBy: entity.deletedBy
	};
}

export class PrismaContactInquiryAdapter implements ContactInquiryPort {
	async listAll(statusFilter?: InquiryStatus): Promise<ContactInquiryRecord[]> {
		const whereClause = {
			deletedAt: null,
			...(statusFilter ? { status: statusFilter } : {})
		};

		const inquiryEntities = await prisma.contactInquiry.findMany({
			where: whereClause,
			orderBy: { createdAt: 'desc' }
		});

		return inquiryEntities.map(toContactInquiryRecord);
	}

	async findById(inquiryId: string): Promise<ContactInquiryRecord | null> {
		const foundInquiry = await prisma.contactInquiry.findFirst({
			where: {
				id: inquiryId,
				deletedAt: null
			}
		});

		if (!foundInquiry) {
			return null;
		}

		return toContactInquiryRecord(foundInquiry);
	}

	async countUnread(): Promise<number> {
		const unreadCount = await prisma.contactInquiry.count({
			where: {
				status: 'NEW',
				deletedAt: null
			}
		});

		return unreadCount;
	}

	async create(inquiryInput: CreateContactInquiryInput): Promise<ContactInquiryRecord> {
		const createdInquiry = await prisma.contactInquiry.create({
			data: {
				name: inquiryInput.name,
				email: inquiryInput.email,
				subject: inquiryInput.subject,
				message: inquiryInput.message,
				lang: inquiryInput.lang ?? 'EN',
				ipAddress: inquiryInput.ipAddress ?? '',
				userAgent: inquiryInput.userAgent ?? ''
			}
		});

		return toContactInquiryRecord(createdInquiry);
	}

	async updateStatus(
		inquiryId: string,
		statusInput: UpdateInquiryStatusInput,
		actorId: string
	): Promise<ContactInquiryRecord> {
		const updatedInquiry = await prisma.contactInquiry.update({
			where: { id: inquiryId },
			data: {
				status: statusInput.status,
				updatedBy: actorId
			}
		});

		return toContactInquiryRecord(updatedInquiry);
	}

	async softDelete(inquiryId: string, actorId: string): Promise<void> {
		await prisma.contactInquiry.update({
			where: { id: inquiryId },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});
	}

	async softDeleteMany(inquiryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		if (inquiryIds.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetRecords = await prisma.contactInquiry.findMany({
			where: { id: { in: inquiryIds }, deletedAt: null },
			select: { id: true, subject: true, email: true, lang: true }
		});
		if (targetRecords.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetIds = targetRecords.map((item) => item.id);
		const updateResult = await prisma.contactInquiry.updateMany({
			where: { id: { in: targetIds }, deletedAt: null },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});

		return {
			deletedCount: updateResult.count,
			deletedItems: targetRecords.map((item) => ({
				id: item.id,
				label: `${item.subject} (${item.email})`,
				lang: item.lang
			}))
		};
	}
}
