import { z } from 'zod';

export const postCategoryFormSchema = z.object({
	slug: z
		.string()
		.trim()
		.min(1, 'Slug wajib diisi')
		.regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung'),
	name: z.string().trim().min(1, 'Nama wajib diisi'),
	sortOrder: z.coerce.number().int().default(0)
});

export function parsePostCategoryForm(formData: FormData) {
	return postCategoryFormSchema.safeParse({
		slug: formData.get('slug'),
		name: formData.get('name'),
		sortOrder: formData.get('sortOrder') ?? 0
	});
}
