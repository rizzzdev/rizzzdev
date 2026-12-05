import { json, type RequestHandler } from '@sveltejs/kit';
import { contactInquiryService } from '$lib/container';
import type { Lang } from '$lib/db';

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	try {
		const payload = await request.json();
		const clientIpAddress = getClientAddress ? getClientAddress() : '127.0.0.1';
		const userAgent = request.headers.get('user-agent') ?? '';
		const targetLang: Lang = payload.lang === 'id' ? 'ID' : 'EN';

		await contactInquiryService.submitInquiry({
			name: typeof payload.name === 'string' ? payload.name : '',
			email: typeof payload.email === 'string' ? payload.email : '',
			subject: typeof payload.subject === 'string' ? payload.subject : '',
			message: typeof payload.message === 'string' ? payload.message : '',
			lang: targetLang,
			ipAddress: clientIpAddress,
			userAgent
		});

		return json({ error: false, message: 'Message sent successfully' });
	} catch (inquiryError: unknown) {
		console.warn('Failed to submit contact inquiry:', inquiryError);
		return json({ error: true, message: 'Failed to submit inquiry' }, { status: 500 });
	}
};
