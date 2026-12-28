import { describe, expect, it } from 'bun:test';
import sharp from 'sharp';
import {
	FileStorageRepository,
	FileStorageService,
	MAXIMUM_IMAGE_UPLOAD_BYTES,
	detectImageFormatFromBytes,
	validateImageUploadBuffer
} from '$lib/modules/file-storage';
import { InMemoryFileStorageAdapter } from '$lib/adapters/in-memory-file-storage.adapter';
import {
	MediaRepository,
	MediaService,
	deriveReadableAltFromFilename,
	type MediaUsageReference
} from '$lib/modules/media';
import { InMemoryMediaAdapter } from '$lib/adapters/in-memory-media.adapter';
import { handle } from '../src/hooks.server';

describe('Phase 1 & Remediation — Upload Security, sharp WebP, SHA-256 Dedup & Shared Media Library', () => {
	it('validates binary magic bytes and blocks spoofed, SVG, empty, and oversized files', async () => {
		const validPng = new Uint8Array(
			await sharp({
				create: {
					width: 64,
					height: 64,
					channels: 4,
					background: { r: 255, g: 255, b: 255, alpha: 1 }
				}
			})
				.png()
				.toBuffer()
		);

		const validJpeg = new Uint8Array(
			await sharp({
				create: {
					width: 64,
					height: 64,
					channels: 3,
					background: { r: 10, g: 10, b: 10 }
				}
			})
				.jpeg()
				.toBuffer()
		);

		expect(detectImageFormatFromBytes(validPng)).toBe('png');
		expect(detectImageFormatFromBytes(validJpeg)).toBe('jpeg');
		expect(validateImageUploadBuffer(validPng, 'application/octet-stream')).toBe('png');

		const svgBytes = new TextEncoder().encode(
			'<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
		);
		expect(() => validateImageUploadBuffer(svgBytes, 'image/png')).toThrow(/SVG/i);

		const spoofedPhpBytes = new TextEncoder().encode('<?php system($_GET["cmd"]); ?>');
		expect(() => validateImageUploadBuffer(spoofedPhpBytes, 'image/jpeg')).toThrow(/Signature/i);

		expect(() => validateImageUploadBuffer(new Uint8Array(0), 'image/png')).toThrow(/kosong/i);

		const oversizedBuffer = new Uint8Array(MAXIMUM_IMAGE_UPLOAD_BYTES + 1);
		expect(() => validateImageUploadBuffer(oversizedBuffer, 'image/png')).toThrow(/5MB/i);
	});

	it('converts oversized JPEG to resized WebP, strips EXIF, and produces deterministic SHA-256 for deduplication', async () => {
		const memoryStorage = new InMemoryFileStorageAdapter();
		const storageService = new FileStorageService(new FileStorageRepository(memoryStorage));

		const rawNoise = Buffer.alloc(2400 * 1200 * 3);
		for (let offset = 0; offset < rawNoise.length; offset++) {
			rawNoise[offset] = (offset * 17) % 255;
		}
		const sourceJpegWithExif = new Uint8Array(
			await sharp(rawNoise, { raw: { width: 2400, height: 1200, channels: 3 } })
				.withMetadata({ exif: { IFD0: { Copyright: 'Secret-Camera-GPS-Tag' } } })
				.jpeg({ quality: 95 })
				.toBuffer()
		);

		const uploadResult = await storageService.uploadImage(
			'Dashboard Screenshot (Final).jpg',
			'image/jpeg',
			sourceJpegWithExif
		);

		expect(uploadResult.url.endsWith('.webp')).toBe(true);
		expect(uploadResult.filename.endsWith('.webp')).toBe(true);
		expect(uploadResult.mimeType).toBe('image/webp');
		expect(uploadResult.detectedInputFormat).toBe('jpeg');
		expect(uploadResult.width).toBe(1920);
		expect(uploadResult.height).toBe(960);
		expect(uploadResult.sizeBytes).toBeLessThan(uploadResult.originalSizeBytes);
		expect(uploadResult.sha256Hash.length).toBe(64);

		const savedBytes = memoryStorage.getStoredBuffer(uploadResult.url);
		expect(savedBytes).toBeDefined();
		expect(detectImageFormatFromBytes(savedBytes!)).toBe('webp');

		const outputMetadata = await sharp(savedBytes!).metadata();
		expect(outputMetadata.format).toBe('webp');
		expect(outputMetadata.exif).toBeUndefined();

		// Preparing the identical image again yields the exact same sha256Hash for deduplication
		const secondPrepared = await storageService.prepareWebpUpload(
			'Duplicate Copy.jpg',
			'image/jpeg',
			sourceJpegWithExif
		);
		expect(secondPrepared.sha256Hash).toBe(uploadResult.sha256Hash);
	});

	it('supports universal media reuse, SHA-256 deduplication, dynamic usage filter, and sync of existing uploads', async () => {
		const usageByUrl = new Map<string, MediaUsageReference[]>();
		const mediaAdapter = new InMemoryMediaAdapter([], async (url) => usageByUrl.get(url) ?? []);
		const mediaService = new MediaService(new MediaRepository(mediaAdapter));

		const firstReg = await mediaService.registerOrReuseAsset(
			{
				filename: '1700000000-ab12cd34-checkout_flow_preview.webp',
				url: '/uploads/1700000000-ab12cd34-checkout_flow_preview.webp',
				mimeType: 'image/webp',
				sizeBytes: 42000,
				width: 1280,
				height: 720,
				sha256Hash: 'hash-checkout-001'
			},
			'admin-1'
		);

		expect(firstReg.deduplicated).toBe(false);
		expect(firstReg.asset.defaultAlt).toBe('Checkout flow preview');
		expect(deriveReadableAltFromFilename('hero-banner_v2.png')).toBe('Hero banner v2');

		// Re-uploading an asset with the same SHA-256 reuses the existing record
		const duplicateReg = await mediaService.registerOrReuseAsset(
			{
				filename: 'another-name.webp',
				url: '/uploads/another-name.webp',
				mimeType: 'image/webp',
				sizeBytes: 42000,
				width: 1280,
				height: 720,
				sha256Hash: 'hash-checkout-001'
			},
			'admin-1'
		);
		expect(duplicateReg.deduplicated).toBe(true);
		expect(duplicateReg.asset.id).toBe(firstReg.asset.id);

		const secondReg = await mediaService.registerOrReuseAsset(
			{
				filename: 'service-arch.webp',
				url: '/uploads/service-arch.webp',
				mimeType: 'image/webp',
				sizeBytes: 30000,
				width: 1000,
				height: 600,
				defaultAlt: 'System architecture diagram',
				sha256Hash: 'hash-arch-002'
			},
			'admin-1'
		);

		// One shared asset used across BOTH Projects and Services
		usageByUrl.set(firstReg.asset.url, [
			{
				entityType: 'PROJECT',
				id: 'proj-1',
				slug: 'aurora-commerce',
				title: 'Aurora Commerce',
				lang: 'EN',
				field: 'gallery'
			},
			{
				entityType: 'SERVICE',
				id: 'srv-1',
				slug: 'custom-web-apps',
				title: 'Custom Web Apps',
				lang: 'EN',
				field: 'thumbnail'
			}
		]);

		const usedInProjects = await mediaService.listActiveMediaWithUsage({ usage: 'PROJECT' });
		expect(usedInProjects).toHaveLength(1);
		expect(usedInProjects[0]?.id).toBe(firstReg.asset.id);

		const usedInServices = await mediaService.listActiveMediaWithUsage({ usage: 'SERVICE' });
		expect(usedInServices).toHaveLength(1);
		expect(usedInServices[0]?.id).toBe(firstReg.asset.id);

		const unusedAssets = await mediaService.listActiveMediaWithUsage({ usage: 'UNUSED' });
		expect(unusedAssets).toHaveLength(1);
		expect(unusedAssets[0]?.id).toBe(secondReg.asset.id);

		// Sync existing files from storage without duplicating already registered URLs
		const memoryStorage = new InMemoryFileStorageAdapter();
		const storageService = new FileStorageService(new FileStorageRepository(memoryStorage));
		const legacyPng = new Uint8Array(
			await sharp({
				create: {
					width: 120,
					height: 80,
					channels: 3,
					background: { r: 30, g: 40, b: 50 }
				}
			})
				.png()
				.toBuffer()
		);
		await memoryStorage.saveFile('legacy-shot.png', legacyPng);

		const inspected = await storageService.inspectStoredImages();
		const syncFirst = await mediaService.syncStoredImages(inspected, 'admin-1');
		expect(syncFirst.importedCount).toBe(1);
		expect(syncFirst.assets[0]?.width).toBe(120);
		expect(syncFirst.assets[0]?.height).toBe(80);

		const syncSecond = await mediaService.syncStoredImages(inspected, 'admin-1');
		expect(syncSecond.importedCount).toBe(0);

		await expect(mediaService.deleteAsset(firstReg.asset.id, 'admin-1', false)).rejects.toThrow(
			/sedang digunakan/i
		);

		const forcedResult = await mediaService.deleteAsset(firstReg.asset.id, 'admin-1', true);
		expect(forcedResult.deletedAsset.id).toBe(firstReg.asset.id);
		expect(await mediaService.getMediaById(firstReg.asset.id)).toBeNull();
	});

	it('blocks unauthenticated requests to /api/uploads and /api/media with HTTP 401 in hooks', async () => {
		const createMockEvent = (pathname: string) =>
			({
				url: new URL(`http://localhost:3001${pathname}`),
				request: new Request(`http://localhost:3001${pathname}`, { method: 'POST' }),
				cookies: {
					get: () => undefined
				},
				locals: {
					adminSession: null
				},
				getClientAddress: () => '127.0.0.99'
			}) as unknown as Parameters<typeof handle>[0]['event'];

		const uploadResponse = await handle({
			event: createMockEvent('/api/uploads'),
			resolve: async () => new Response('ok')
		});
		expect(uploadResponse.status).toBe(401);

		const mediaResponse = await handle({
			event: createMockEvent('/api/media'),
			resolve: async () => new Response('ok')
		});
		expect(mediaResponse.status).toBe(401);
	});
});
