import { readFile, stat } from 'node:fs/promises';
import { resolve, basename, extname } from 'node:path';
import type { RequestHandler } from './$types';

const INLINE_IMAGE_MIME_TYPES: Record<string, string> = {
	'.webp': 'image/webp',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.avif': 'image/avif'
};

export const GET: RequestHandler = async ({ params, request }) => {
	const safeFileName = basename(params.file ?? '');
	if (!safeFileName) {
		return new Response('File parameter missing', { status: 400 });
	}

	const uploadsDirectory = resolve(process.cwd(), process.env.UPLOAD_DIR ?? 'uploads');
	const targetFilePath = resolve(uploadsDirectory, safeFileName);
	if (!targetFilePath.startsWith(uploadsDirectory)) {
		return new Response('Invalid file path', { status: 400 });
	}

	const fileExtension = extname(safeFileName).toLowerCase();
	const inlineContentType = INLINE_IMAGE_MIME_TYPES[fileExtension];

	try {
		const fileStat = await stat(targetFilePath);
		const entityTag = `W/"${fileStat.size}-${Math.floor(fileStat.mtimeMs)}"`;
		const ifNoneMatch = request.headers.get('if-none-match');

		if (ifNoneMatch && ifNoneMatch === entityTag) {
			return new Response(null, {
				status: 304,
				headers: {
					ETag: entityTag,
					'Cache-Control': 'public, max-age=31536000, immutable'
				}
			});
		}

		const fileBuffer = await readFile(targetFilePath);
		const headers = new Headers({
			'Content-Type': inlineContentType ?? 'application/octet-stream',
			'Cache-Control': 'public, max-age=31536000, immutable',
			ETag: entityTag,
			'X-Content-Type-Options': 'nosniff',
			'Content-Security-Policy': "default-src 'none'; sandbox"
		});

		if (!inlineContentType) {
			headers.set('Content-Disposition', `attachment; filename="${safeFileName}"`);
		}

		return new Response(fileBuffer, { headers });
	} catch {
		return new Response('File not found', {
			status: 404,
			statusText: 'Not Found'
		});
	}
};
