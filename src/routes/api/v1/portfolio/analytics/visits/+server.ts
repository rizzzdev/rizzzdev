import { json, type RequestHandler } from '@sveltejs/kit';
import { visitService } from '$lib/container';
import type { Lang, VisitSource } from '$lib/db';

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	try {
		const payload = await request.json();
		const clientIpAddress = getClientAddress ? getClientAddress() : '127.0.0.1';
		const userAgent = request.headers.get('user-agent') ?? '';
		const targetLang: Lang = payload.lang === 'id' ? 'ID' : 'EN';

		let source: VisitSource = 'DIRECT';
		if (payload.referrer && typeof payload.referrer === 'string') {
			const referrerString = payload.referrer.toLowerCase();
			if (
				referrerString.includes('google') ||
				referrerString.includes('bing') ||
				referrerString.includes('yahoo') ||
				referrerString.includes('duckduckgo')
			) {
				source = 'SEARCH';
			} else if (
				referrerString.includes('twitter') ||
				referrerString.includes('x.com') ||
				referrerString.includes('linkedin') ||
				referrerString.includes('github') ||
				referrerString.includes('instagram') ||
				referrerString.includes('tiktok')
			) {
				source = 'SOCIAL';
			} else {
				source = 'REFERRAL';
			}
		}

		await visitService.trackVisit({
			ipAddress: clientIpAddress,
			path: typeof payload.path === 'string' ? payload.path : '/',
			referrer: typeof payload.referrer === 'string' ? payload.referrer : '',
			source,
			countryCode: '',
			countryName: '',
			userAgent,
			lang: targetLang
		});

		return json({ error: false, message: 'Visit recorded' });
	} catch (recordError: unknown) {
		console.warn('Failed to record visit:', recordError);
		return json({ error: true, message: 'Failed to record visit' }, { status: 500 });
	}
};
