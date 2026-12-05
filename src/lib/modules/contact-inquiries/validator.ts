import { z } from 'zod';

export const createContactInquirySchema = z.object({
	name: z.string().min(1, 'Nama wajib diisi'),
	email: z.string().email('Format email tidak valid'),
	subject: z.string().min(1, 'Subjek pesan wajib diisi'),
	message: z.string().min(1, 'Isi pesan wajib diisi'),
	lang: z.enum(['EN', 'ID']).default('EN')
});

export const updateInquiryStatusSchema = z.object({
	status: z.enum(['NEW', 'READ', 'REPLIED'])
});
