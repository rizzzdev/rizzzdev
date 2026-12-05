import type { z } from 'zod';

/**
 * Error per-field dari hasil safeParse — kunci = path field (mis. `slug`,
 * `links.demo`, `projects.0.title`). Hanya issue dengan path yang dimasukkan;
 * issue duplikat di field yang sama memakai pesan pertama.
 */
export const fieldErrorsOf = (issues: z.ZodIssue[]): Record<string, string> => {
	const errors: Record<string, string> = {};
	for (const issue of issues) {
		const key = issue.path.join('.');
		if (key && !(key in errors)) errors[key] = issue.message;
	}
	return errors;
};

export * from './schemas';
