import { createHash } from 'node:crypto';
import sharp from 'sharp';
import type { DetectedImageFormat } from './validator';

// Bounded memory configuration for 450MB Alpine (musl) production container
sharp.cache(false);
sharp.concurrency(1);

const DEFAULT_MAX_DIMENSION_PX = 1920;
const DEFAULT_WEBP_QUALITY = 82;
const MAXIMUM_INPUT_PIXELS = 40_000_000;

export interface ProcessedWebpImage {
	buffer: Uint8Array;
	width: number;
	height: number;
	sizeBytes: number;
	sha256Hash: string;
	mimeType: 'image/webp';
	format: 'webp';
}

export interface WebpConversionOptions {
	maxDimension?: number;
	quality?: number;
}

export function computeSha256Hex(fileBuffer: Uint8Array): string {
	return createHash('sha256').update(fileBuffer).digest('hex');
}

export async function inspectImageDimensions(
	fileBuffer: Uint8Array
): Promise<{ width: number; height: number }> {
	const metadata = await sharp(fileBuffer, {
		limitInputPixels: MAXIMUM_INPUT_PIXELS
	}).metadata();
	return {
		width: metadata.width ?? 0,
		height: metadata.height ?? 0
	};
}

export async function convertImageBufferToWebp(
	sourceBuffer: Uint8Array,
	detectedFormat: DetectedImageFormat,
	options: WebpConversionOptions = {}
): Promise<ProcessedWebpImage> {
	const maxDimension = options.maxDimension ?? DEFAULT_MAX_DIMENSION_PX;
	const quality = options.quality ?? DEFAULT_WEBP_QUALITY;

	const canBeAnimated = detectedFormat === 'gif' || detectedFormat === 'webp';
	const sourceMetadata = await sharp(sourceBuffer, {
		animated: canBeAnimated,
		limitInputPixels: MAXIMUM_INPUT_PIXELS
	}).metadata();

	const isAnimated = canBeAnimated && (sourceMetadata.pages ?? 1) > 1;

	let sharpPipeline = sharp(sourceBuffer, {
		animated: isAnimated,
		limitInputPixels: MAXIMUM_INPUT_PIXELS
	});

	if (!isAnimated) {
		sharpPipeline = sharpPipeline.rotate();
	}

	sharpPipeline = sharpPipeline
		.resize({
			width: maxDimension,
			height: maxDimension,
			fit: 'inside',
			withoutEnlargement: true
		})
		.webp({
			quality,
			effort: 4
		});

	const { data, info } = await sharpPipeline.toBuffer({ resolveWithObject: true });
	const resolvedHeight = isAnimated && info.pageHeight ? info.pageHeight : info.height;
	const outputBuffer = new Uint8Array(data);

	return {
		buffer: outputBuffer,
		width: info.width,
		height: resolvedHeight,
		sizeBytes: data.byteLength,
		sha256Hash: computeSha256Hex(outputBuffer),
		mimeType: 'image/webp',
		format: 'webp'
	};
}
