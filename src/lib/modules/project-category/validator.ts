import { z } from 'zod';

export const projectCategoryFormSchema = z.object({
	slug: z
		.string()
		.trim()
		.min(1, 'Slug wajib diisi')
		.regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung'),
	name: z.string().trim().min(1, 'Nama wajib diisi'),
	sortOrder: z.coerce.number().int().default(0)
});

export function parseProjectCategoryForm(formData: FormData) {
	return projectCategoryFormSchema.safeParse({
		slug: formData.get('slug'),
		name: formData.get('name'),
		sortOrder: formData.get('sortOrder') ?? 0
	});
}
