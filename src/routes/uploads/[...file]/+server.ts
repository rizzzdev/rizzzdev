import { readFile } from 'node:fs/promises';
import { resolve, basename, extname } from 'node:path';
import type { RequestHandler } from './$types';

const MIME_TYPES_MAP: Record<string, string> = {
	'.webp': 'image/webp',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.svg': 'image/svg+xml',
	'.pdf': 'application/pdf',
	'.json': 'application/json'
};

export const GET: RequestHandler = async ({ params }) => {
	const safeFileName = basename(params.file ?? '');
	if (!safeFileName) {
		return new Response('File parameter missing', { status: 400 });
	}

	const uploadsDirectory = process.env.UPLOAD_DIR ?? 'uploads';
	const targetFilePath = resolve(process.cwd(), uploadsDirectory, safeFileName);
	const fileExtension = extname(safeFileName).toLowerCase();
	const contentType = MIME_TYPES_MAP[fileExtension] ?? 'application/octet-stream';

	try {
		const fileBuffer = await readFile(targetFilePath);
		return new Response(fileBuffer, {
			headers: {
				'Content-Type': contentType,
				'Cache-Control': 'public, max-age=86400',
				'X-Content-Type-Options': 'nosniff'
			}
		});
	} catch {
		return new Response('File not found', {
			status: 404,
			statusText: 'Not Found'
		});
	}
};
