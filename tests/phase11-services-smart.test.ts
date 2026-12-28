import { describe, expect, it } from 'bun:test';
import { services, servicesId, techStacks } from '$lib/data';

describe('Phase 11 — Six SMART Bilingual Services & Discovery Call', () => {
	const validStackSlugs = new Set(techStacks.map((item) => item.slug));

	it('defines exactly 6 matching EN and ID services with sequential numbers 01–06', () => {
		expect(services).toHaveLength(6);
		expect(servicesId).toHaveLength(6);

		expect(services.map((s) => s.slug)).toEqual(servicesId.map((s) => s.slug));
		expect(services.map((s) => s.num)).toEqual(['01', '02', '03', '04', '05', '06']);
		expect(servicesId.map((s) => s.num)).toEqual(['01', '02', '03', '04', '05', '06']);
	});

	it('enforces SMART metrics/timeframes and valid techStack & related slugs on every service', () => {
		const validServiceSlugs = new Set(services.map((s) => s.slug));
		const timeOrMetricRegex = /\d+|zero|0|100%|<\s*\d+/i;

		for (const collection of [services, servicesId]) {
			for (const service of collection) {
				expect(service.intro.length).toBeGreaterThanOrEqual(4);
				expect(service.features).toHaveLength(6);
				expect(service.deliverables.length).toBeGreaterThanOrEqual(4);
				expect(service.outcomes).toHaveLength(4);

				// SMART: measurable numbers/metrics/timeframes appear in outcomes & deliverables
				const hasSmartOutcome = service.outcomes.some(
					(o) => timeOrMetricRegex.test(o.value) || timeOrMetricRegex.test(o.label)
				);
				expect(hasSmartOutcome).toBe(true);

				const hasTimeBoundedDeliverable = service.deliverables.some((d) =>
					/\d+|week|minggu|day|hari|month|bulan|24h|24 jam|pasca/i.test(d)
				);
				expect(hasTimeBoundedDeliverable).toBe(true);

				// Every stack slug must exist in master techStacks
				for (const stackSlug of service.stack) {
					expect(validStackSlugs.has(stackSlug)).toBe(true);
				}

				// Every related slug must point to an existing service
				for (const relatedSlug of service.related) {
					expect(validServiceSlugs.has(relatedSlug)).toBe(true);
					expect(relatedSlug).not.toBe(service.slug);
				}
			}
		}
	});

	it('uses discovery call flow without hardcoded price menus across all services', () => {
		for (const collection of [services, servicesId]) {
			for (const service of collection) {
				const fullText = [service.tagline, service.blurb, ...service.intro].join(' ');
				expect(fullText.toLowerCase()).toContain('discovery call');
				expect(fullText).not.toMatch(/rp\s?\d|usd\s?\d|\$\d+/i);
			}
		}
	});

	it('targets school and university students specifically in the coding tutor service', () => {
		const tutorEn = services.find((s) => s.slug === 'web-coding-tutoring-mentoring');
		const tutorId = servicesId.find((s) => s.slug === 'web-coding-tutoring-mentoring');

		expect(tutorEn).toBeDefined();
		expect(tutorId).toBeDefined();

		const enText = [tutorEn!.title, tutorEn!.tagline, tutorEn!.blurb, ...tutorEn!.intro].join(' ');
		const idText = [tutorId!.title, tutorId!.tagline, tutorId!.blurb, ...tutorId!.intro].join(' ');

		expect(enText.toLowerCase()).toContain('student');
		expect(enText.toLowerCase()).not.toContain('corporate');
		expect(idText.toLowerCase()).toContain('pelajar');
		expect(idText.toLowerCase()).toContain('mahasiswa');
		expect(idText.toLowerCase()).not.toContain('korporat');
	});
});
