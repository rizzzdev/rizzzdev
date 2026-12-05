import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { authenticationService } from '$lib/container';

export const load: PageServerLoad = async ({ cookies }) => {
	const sessionToken = cookies.get('session_token');
	if (sessionToken) {
		const existingSession = await authenticationService.resolveSessionFromToken(sessionToken);
		if (existingSession) {
			throw redirect(303, '/admin/dashboard');
		}
	}

	return {};
};

export const actions: Actions = {
	login: async ({ request, cookies, getClientAddress }) => {
		const formData = await request.formData();
		const usernameValue = (formData.get('username') ?? '').toString().trim();
		const passwordValue = (formData.get('password') ?? '').toString();

		if (!usernameValue || !passwordValue) {
			return fail(400, {
				errorMessage: 'Username dan password wajib diisi.',
				username: usernameValue
			});
		}

		try {
			const clientIpAddress = getClientAddress ? getClientAddress() : '127.0.0.1';
			const clientUserAgent = request.headers.get('user-agent') ?? '';

			const loginOutcome = await authenticationService.loginWithCredentials(
				{
					username: usernameValue,
					password: passwordValue
				},
				{
					ipAddress: clientIpAddress,
					userAgent: clientUserAgent
				}
			);

			cookies.set('session_token', loginOutcome.sessionToken, {
				path: '/',
				httpOnly: true,
				sameSite: 'strict',
				secure: process.env.NODE_ENV === 'production',
				maxAge: 60 * 60 * 12
			});
		} catch (errorInstance: unknown) {
			const readableErrorMessage =
				errorInstance instanceof Error
					? errorInstance.message
					: 'Terjadi kegagalan saat proses login.';
			return fail(400, {
				errorMessage: readableErrorMessage,
				username: usernameValue
			});
		}

		throw redirect(303, '/admin/dashboard');
	}
};
