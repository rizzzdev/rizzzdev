import type { AuthenticatedAdminSession } from '$lib/modules/authentication';

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			adminSession: AuthenticatedAdminSession | null;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

declare module '$app/paths' {
	export function resolve(route: string, params?: Record<string, string | undefined>): string;
}

export {};
