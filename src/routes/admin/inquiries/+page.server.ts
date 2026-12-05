import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { InquiryStatus } from '$lib/db';
import { contactInquiryService, auditLogService } from '$lib/container';

export const load: PageServerLoad = async ({ url }) => {
	const statusParam = url.searchParams.get('status') as InquiryStatus | null;
	const allInquiries = await contactInquiryService.listInquiries();
	const inquiryList = statusParam
		? allInquiries.filter((inquiryItem) => inquiryItem.status === statusParam)
		: allInquiries;

	const counts = {
		total: allInquiries.length,
		new: allInquiries.filter((inquiryItem) => inquiryItem.status === 'NEW').length,
		read: allInquiries.filter((inquiryItem) => inquiryItem.status === 'READ').length,
		replied: allInquiries.filter((inquiryItem) => inquiryItem.status === 'REPLIED').length
	};

	return {
		inquiries: inquiryList,
		currentStatus: statusParam ?? 'ALL',
		counts
	};
};

export const actions: Actions = {
	updateStatus: async ({ request }) => {
		const formData = await request.formData();
		const inquiryId = formData.get('inquiryId')?.toString();
		const statusValue = formData.get('status')?.toString() as InquiryStatus | undefined;

		if (!inquiryId || !statusValue) {
			return fail(400, { errorMessage: 'ID dan status pesan wajib disediakan.' });
		}

		try {
			const actorId = 'admin';
			const updatedInquiry = await contactInquiryService.updateInquiryStatus(
				inquiryId,
				{ status: statusValue },
				actorId
			);

			await auditLogService.recordLog({
				action: 'UPDATE',
				entityType: 'CONTENT',
				entityId: inquiryId,
				actorId,
				payload: { status: updatedInquiry.status }
			});

			return {
				successMessage: `Status pesan dari ${updatedInquiry.name} diubah menjadi ${updatedInquiry.status}.`
			};
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal memperbarui status pesan.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	},

	delete: async ({ request }) => {
		const formData = await request.formData();
		const inquiryId = formData.get('inquiryId')?.toString();
		if (!inquiryId) {
			return fail(400, { errorMessage: 'ID Pesan tidak valid.' });
		}

		try {
			const actorId = 'admin';
			await contactInquiryService.deleteInquiry(inquiryId, actorId);

			await auditLogService.recordLog({
				action: 'DELETE',
				entityType: 'CONTENT',
				entityId: inquiryId,
				actorId,
				payload: { inquiryId }
			});

			return { successMessage: 'Pesan berhasil dihapus.' };
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus pesan.';
			return fail(400, { errorMessage: readableErrorMessage });
		}
	}
};
