import type { InquiryStatus } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	ContactInquiryPort,
	ContactInquiryRecord,
	CreateContactInquiryInput,
	UpdateInquiryStatusInput
} from '$lib/modules/contact-inquiries';

export class InMemoryContactInquiryAdapter implements ContactInquiryPort {
	private records: ContactInquiryRecord[] = [
		{
			id: 'inq-01',
			name: 'Budi Pratama',
			email: 'budi.pratama@techcorp.id',
			subject: 'Pengembangan Web Platform ERP Internal',
			message:
				'Halo, kami ingin mendiskusikan pembangunan web application ERP kustom untuk menggantikan sistem lama.',
			status: 'NEW',
			lang: 'ID',
			ipAddress: '180.252.164.21',
			userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
			createdAt: new Date(Date.now() - 1000 * 60 * 45), // 45 menit lalu
			updatedAt: new Date(Date.now() - 1000 * 60 * 45),
			deletedAt: null,
			createdBy: null,
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'inq-02',
			name: 'Sarah Jenkins',
			email: 'sarah.j@venturecapital.co',
			subject: 'Fintech Portfolio Dashboard Architecture',
			message:
				'We loved your portfolio and would like to hire you for a 3-month contract to architect our web client.',
			status: 'READ',
			lang: 'EN',
			ipAddress: '54.210.12.98',
			userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
			createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 jam lalu
			updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
			deletedAt: null,
			createdBy: null,
			updatedBy: null,
			deletedBy: null
		},
		{
			id: 'inq-03',
			name: 'Andi Wijaya',
			email: 'andi@startupstudio.xyz',
			subject: 'Konsultasi Performa Frontend Next.js / SvelteKit',
			message:
				'Situs e-commerce kami memiliki Core Web Vitals yang rendah, mohon estimasi audit performa.',
			status: 'REPLIED',
			lang: 'ID',
			ipAddress: '114.124.200.5',
			userAgent: 'Mozilla/5.0 (X11; Linux x86_64)',
			createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 hari lalu
			updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
			deletedAt: null,
			createdBy: null,
			updatedBy: null,
			deletedBy: null
		}
	];

	async listAll(statusFilter?: InquiryStatus): Promise<ContactInquiryRecord[]> {
		return this.records
			.filter((recordItem) => {
				const isNotDeleted = recordItem.deletedAt === null;
				const matchesStatus = statusFilter ? recordItem.status === statusFilter : true;
				return isNotDeleted && matchesStatus;
			})
			.sort(
				(firstRecord, secondRecord) =>
					secondRecord.createdAt.getTime() - firstRecord.createdAt.getTime()
			);
	}

	async findById(inquiryId: string): Promise<ContactInquiryRecord | null> {
		const foundItem = this.records.find(
			(recordItem) => recordItem.id === inquiryId && recordItem.deletedAt === null
		);
		return foundItem ?? null;
	}

	async countUnread(): Promise<number> {
		return this.records.filter(
			(recordItem) => recordItem.deletedAt === null && recordItem.status === 'NEW'
		).length;
	}

	async create(input: CreateContactInquiryInput): Promise<ContactInquiryRecord> {
		const generatedId = `inq-${Date.now()}`;
		const createdRecord: ContactInquiryRecord = {
			id: generatedId,
			name: input.name,
			email: input.email,
			subject: input.subject,
			message: input.message,
			status: 'NEW',
			lang: input.lang ?? 'EN',
			ipAddress: input.ipAddress ?? '',
			userAgent: input.userAgent ?? '',
			createdAt: new Date(),
			updatedAt: new Date(),
			deletedAt: null,
			createdBy: null,
			updatedBy: null,
			deletedBy: null
		};

		this.records.unshift(createdRecord);
		return createdRecord;
	}

	async updateStatus(
		inquiryId: string,
		input: UpdateInquiryStatusInput,
		actorId: string
	): Promise<ContactInquiryRecord> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === inquiryId && recordItem.deletedAt === null
		);
		if (targetIndex === -1) {
			throw new Error(`Inquiry dengan ID ${inquiryId} tidak ditemukan.`);
		}

		const existingRecord = this.records[targetIndex];
		const updatedRecord: ContactInquiryRecord = {
			...existingRecord,
			status: input.status,
			updatedAt: new Date(),
			updatedBy: actorId
		};

		this.records[targetIndex] = updatedRecord;
		return updatedRecord;
	}

	async softDelete(inquiryId: string, actorId: string): Promise<void> {
		const targetIndex = this.records.findIndex(
			(recordItem) => recordItem.id === inquiryId && recordItem.deletedAt === null
		);
		if (targetIndex !== -1) {
			this.records[targetIndex] = {
				...this.records[targetIndex],
				deletedAt: new Date(),
				deletedBy: actorId
			};
		}
	}

	async softDeleteMany(inquiryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		const idSet = new Set(inquiryIds);
		const now = new Date();
		const deletedItems: BulkDeleteResult['deletedItems'] = [];
		this.records = this.records.map((recordItem) => {
			if (recordItem.deletedAt === null && idSet.has(recordItem.id)) {
				deletedItems.push({
					id: recordItem.id,
					label: `${recordItem.subject} (${recordItem.email})`,
					lang: recordItem.lang
				});
				return { ...recordItem, deletedAt: now, deletedBy: actorId };
			}
			return recordItem;
		});
		return { deletedCount: deletedItems.length, deletedItems };
	}
}
