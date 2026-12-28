import { describe, expect, it } from 'bun:test';
import {
	parseGalleryFromFormData,
	toFrontendProject,
	toFrontendService,
	toGalleryMediaArray,
	toInputJsonGallery
} from '$lib/modules/shared';
import { ProjectRepository, ProjectService, createProjectSchema } from '$lib/modules/projects';
import { ServiceRepository, ServiceService, createServiceSchema } from '$lib/modules/services';
import { InMemoryProjectAdapter } from '$lib/adapters/in-memory-project.adapter';
import { InMemoryServiceAdapter } from '$lib/adapters/in-memory-service.adapter';

describe('Phase 3 — Multi-Image Gallery for Works & Services', () => {
	it('parses and normalizes gallery_json safely from FormData', () => {
		const formData = new FormData();
		formData.set(
			'gallery_json',
			JSON.stringify([
				{
					url: ' /uploads/slide-1.webp ',
					alt: ' Checkout screen ',
					caption: ' Alur pembayaran cepat ',
					tag: ' UI '
				},
				{
					url: '',
					alt: 'Should be dropped',
					caption: 'Empty url'
				},
				{
					url: '/uploads/slide-2.webp',
					alt: 'System diagram',
					caption: 'Arsitektur backend'
				}
			])
		);

		const parsedSlides = parseGalleryFromFormData(formData);
		expect(parsedSlides).toEqual([
			{
				url: '/uploads/slide-1.webp',
				alt: 'Checkout screen',
				caption: 'Alur pembayaran cepat',
				tag: 'UI'
			},
			{
				url: '/uploads/slide-2.webp',
				alt: 'System diagram',
				caption: 'Arsitektur backend'
			}
		]);

		const badFormData = new FormData();
		badFormData.set('gallery_json', '{invalid-json');
		expect(parseGalleryFromFormData(badFormData)).toEqual([]);

		expect(toGalleryMediaArray('not-an-array')).toEqual([]);
		expect(toInputJsonGallery(parsedSlides)).toEqual(parsedSlides);
	});

	it('persists and maps multi-image gallery on Works (Projects)', async () => {
		const projectService = new ProjectService(new ProjectRepository(new InMemoryProjectAdapter()));
		const validated = createProjectSchema.parse({
			lang: 'EN',
			slug: 'aurora-pos',
			title: 'Aurora POS',
			category: 'fullstack',
			gallery: [
				{
					url: '/uploads/aurora-1.webp',
					alt: 'POS Cashier Screen',
					caption: 'Offline-first cashier screen with barcode scanner support',
					tag: 'UI'
				},
				{
					url: '/uploads/aurora-2.webp',
					alt: 'Sales Analytics',
					caption: 'Real-time store margin & stock tracking dashboard',
					tag: 'Dashboard'
				}
			]
		});

		const createdProject = await projectService.createProject(validated, 'admin-1');
		expect(createdProject.gallery).toHaveLength(2);

		const frontendProject = toFrontendProject(createdProject);
		expect(frontendProject.gallery).toHaveLength(2);
		expect(frontendProject.gallery?.[0]?.caption).toContain('Offline-first');

		const updatedProject = await projectService.updateProject(
			createdProject.id,
			{
				gallery: [
					{
						url: '/uploads/aurora-2.webp',
						alt: 'Sales Analytics',
						caption: 'Updated order first'
					}
				]
			},
			'admin-1'
		);
		expect(updatedProject.gallery).toHaveLength(1);
		expect(updatedProject.gallery[0]?.url).toBe('/uploads/aurora-2.webp');
	});

	it('persists and maps multi-image gallery on Services', async () => {
		const serviceService = new ServiceService(new ServiceRepository(new InMemoryServiceAdapter()));
		const validated = createServiceSchema.parse({
			lang: 'ID',
			slug: 'arsitektur-cloud',
			title: 'Arsitektur Cloud & API',
			gallery: [
				{
					url: '/uploads/srv-1.webp',
					alt: 'API Gateway Topology',
					caption: 'Skema load balancing dan zero-downtime deployment',
					tag: 'Architecture'
				}
			]
		});

		const createdService = await serviceService.createService(validated, 'admin-1');
		expect(createdService.gallery).toHaveLength(1);

		const frontendService = toFrontendService(createdService);
		expect(frontendService.gallery).toHaveLength(1);
		expect(frontendService.gallery?.[0]?.tag).toBe('Architecture');
	});
});
