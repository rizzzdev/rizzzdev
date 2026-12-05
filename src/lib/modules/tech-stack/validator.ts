import { z } from 'zod';

export const techStackFormSchema = z.object({
	slug: z
		.string()
		.trim()
		.min(1, 'Slug wajib diisi')
		.regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung'),
	name: z.string().trim().min(1, 'Nama wajib diisi'),
	role: z.string().trim().default(''),
	sortOrder: z.coerce.number().int().default(0)
});

export function parseTechStackForm(formData: FormData) {
	return techStackFormSchema.safeParse({
		slug: formData.get('slug'),
		name: formData.get('name'),
		role: formData.get('role') ?? '',
		sortOrder: formData.get('sortOrder') ?? 0
	});
}
