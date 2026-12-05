import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { authenticationService, contactInquiryService } from '$lib/container';

export const load: LayoutServerLoad = async ({ cookies }) => {
	const sessionToken = cookies.get('session_token');
	if (!sessionToken) {
		throw redirect(303, '/auth/login');
	}

	const authenticatedSession = await authenticationService.resolveSessionFromToken(sessionToken);
	if (!authenticatedSession) {
		cookies.delete('session_token', { path: '/' });
		throw redirect(303, '/auth/login');
	}

	const unreadInquiriesCount = await contactInquiryService.getUnreadCount();

	return {
		authenticatedSession,
		unreadInquiriesCount
	};
};
