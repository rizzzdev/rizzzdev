import { z } from 'zod';

export const loginCredentialsSchema = z.object({
	username: z.string().trim().min(1, 'Username wajib diisi'),
	password: z.string().min(1, 'Password wajib diisi')
});

export function parseLoginCredentials(formData: FormData) {
	return loginCredentialsSchema.safeParse({
		username: formData.get('username'),
		password: formData.get('password')
	});
}
