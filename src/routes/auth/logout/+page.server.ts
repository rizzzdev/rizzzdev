import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { authenticationService } from '$lib/container';

export const load: PageServerLoad = async ({ cookies }) => {
	const sessionToken = cookies.get('session_token');
	if (sessionToken) {
		const existingSession = await authenticationService.resolveSessionFromToken(sessionToken);
		if (existingSession) {
			await authenticationService.logout(existingSession.sessionId);
		}
		cookies.delete('session_token', { path: '/' });
	}

	throw redirect(303, '/auth/login');
};

export const actions: Actions = {
	default: async ({ cookies }) => {
		const sessionToken = cookies.get('session_token');
		if (sessionToken) {
			const existingSession = await authenticationService.resolveSessionFromToken(sessionToken);
			if (existingSession) {
				await authenticationService.logout(existingSession.sessionId);
			}
			cookies.delete('session_token', { path: '/' });
		}

		throw redirect(303, '/auth/login');
	}
};
