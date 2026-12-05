import { redirect, type Handle } from '@sveltejs/kit';
import { authenticationService } from '$lib/container';

interface SlidingWindowRateLimitRecord {
	requestTimestamps: number[];
}

const rateLimitStorage: Map<string, SlidingWindowRateLimitRecord> = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 menit
const MAX_REQUESTS_PER_WINDOW = 120;
const MAX_AUTH_REQUESTS_PER_WINDOW = 20;

function cleanupStaleRateLimitRecords(): void {
	const currentTimestamp = Date.now();
	for (const [clientIdentifier, rateLimitRecord] of rateLimitStorage.entries()) {
		const recentTimestamps = rateLimitRecord.requestTimestamps.filter(
			(timestamp) => currentTimestamp - timestamp < RATE_LIMIT_WINDOW_MS
		);
		if (recentTimestamps.length === 0) {
			rateLimitStorage.delete(clientIdentifier);
		} else {
			rateLimitRecord.requestTimestamps = recentTimestamps;
		}
	}
}

function checkRateLimit(clientIpAddress: string, requestedPath: string): boolean {
	cleanupStaleRateLimitRecords();

	const isAuthEndpoint =
		requestedPath.startsWith('/auth') || requestedPath.startsWith('/api/v1/auth');
	const maxAllowedRequests = isAuthEndpoint
		? MAX_AUTH_REQUESTS_PER_WINDOW
		: MAX_REQUESTS_PER_WINDOW;
	const rateLimitKey = `${clientIpAddress}:${isAuthEndpoint ? 'auth' : 'general'}`;

	const currentTimestamp = Date.now();
	const existingRecord = rateLimitStorage.get(rateLimitKey);

	if (!existingRecord) {
		rateLimitStorage.set(rateLimitKey, {
			requestTimestamps: [currentTimestamp]
		});
		return true;
	}

	if (existingRecord.requestTimestamps.length >= maxAllowedRequests) {
		return false; // Rate limit exceeded
	}

	existingRecord.requestTimestamps.push(currentTimestamp);
	rateLimitStorage.set(rateLimitKey, existingRecord);
	return true;
}

export const handle: Handle = async ({ event, resolve }) => {
	let clientIpAddress: string;
	try {
		clientIpAddress = event.getClientAddress ? event.getClientAddress() : '127.0.0.1';
	} catch {
		clientIpAddress = '127.0.0.1';
	}

	const requestedPath = event.url.pathname;

	// 1. Rate Limiting Protection (bebas memory leak via auto-purge sliding window)
	const isAllowed = checkRateLimit(clientIpAddress, requestedPath);
	if (!isAllowed) {
		return new Response('Too Many Requests. Silakan coba beberapa saat lagi.', {
			status: 429,
			headers: {
				'Content-Type': 'text/plain; charset=utf-8',
				'Retry-After': '60'
			}
		});
	}

	// 2. OWASP Verified Session Resolution
	const sessionTokenCookie = event.cookies.get('session_token');
	if (sessionTokenCookie) {
		try {
			const resolvedAdminSession =
				await authenticationService.resolveSessionFromToken(sessionTokenCookie);
			event.locals.adminSession = resolvedAdminSession;
		} catch (resolutionError: unknown) {
			console.warn('Gagal memverifikasi session token:', resolutionError);
			event.locals.adminSession = null;
		}
	} else {
		event.locals.adminSession = null;
	}

	// 3. Route Access Guard untuk halaman /admin/*
	if (requestedPath.startsWith('/admin') && !event.locals.adminSession) {
		throw redirect(303, '/auth/login');
	}

	const response = await resolve(event);

	// 4. OWASP Top 10 Security Headers
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

	return response;
};
