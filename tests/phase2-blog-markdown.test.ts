import { describe, expect, it } from 'bun:test';
import {
	estimateReadingMinutes,
	extractBlogOutline,
	isSafeMarkdownHref,
	parseBlogBlocks,
	parseInlineTokens,
	slugifyPostTitle,
	splitMarkdownBlocks
} from '$lib/features/blog';

describe('Phase 2 — Markdown Engine, Code Blocks & Slug Helper', () => {
	it('slugifies titles cleanly including accents and punctuation', () => {
		expect(slugifyPostTitle('Why Core Web Vitals Still Decide!')).toBe(
			'why-core-web-vitals-still-decide'
		);
		expect(slugifyPostTitle('  Café & SvelteKit 2: Tips  ')).toBe('cafe-sveltekit-2-tips');
	});

	it('splits markdown blocks while preserving empty lines inside fenced code blocks', () => {
		const rawText = [
			'Intro paragraph.',
			'',
			'```ts',
			'const greeting = "hello";',
			'',
			'console.log(greeting);',
			'```',
			'',
			'## Conclusion'
		].join('\n');

		const blocks = splitMarkdownBlocks(rawText);
		expect(blocks).toHaveLength(3);
		expect(blocks[1]).toContain('const greeting = "hello";\n\nconsole.log(greeting);');
		expect(blocks[2]).toBe('## Conclusion');
	});

	it('parses inline tokens safely and blocks javascript: URLs', () => {
		expect(isSafeMarkdownHref('https://rizzz.dev/projects')).toBe(true);
		expect(isSafeMarkdownHref('/services')).toBe(true);
		expect(isSafeMarkdownHref('javascript:alert(1)')).toBe(false);

		const tokens = parseInlineTokens(
			'Use **Bun** with `SvelteKit` and *runes* via [docs](https://svelte.dev) or [bad](javascript:alert(1)).'
		);
		expect(tokens.some((token) => token.kind === 'strong' && token.value === 'Bun')).toBe(true);
		expect(tokens.some((token) => token.kind === 'code' && token.value === 'SvelteKit')).toBe(true);
		expect(tokens.some((token) => token.kind === 'emphasis' && token.value === 'runes')).toBe(true);
		expect(
			tokens.some(
				(token) =>
					token.kind === 'link' && token.label === 'docs' && token.href === 'https://svelte.dev'
			)
		).toBe(true);
		expect(tokens.some((token) => token.kind === 'link' && token.label === 'bad')).toBe(false);
	});

	it('parses headings, blockquotes, grouped lists, and code fences into structured blocks', () => {
		const rawBlocks = [
			'## Architecture Notes',
			'### Layered Flow',
			'> Keep domain pure and testable.',
			'1. **Measure first**',
			'2. **Ship iteratively**',
			'- Fast cold starts',
			'- Strict types',
			'```bash\nbun test\n```'
		];

		const parsed = parseBlogBlocks(rawBlocks);
		expect(parsed[0]).toEqual({
			type: 'heading',
			level: 2,
			text: 'Architecture Notes',
			id: 'architecture-notes'
		});
		expect(parsed[1]).toEqual({
			type: 'heading',
			level: 3,
			text: 'Layered Flow',
			id: 'layered-flow'
		});
		expect(parsed[2].type).toBe('blockquote');
		expect(parsed[3]).toMatchObject({ type: 'list', ordered: true });
		if (parsed[3].type === 'list') {
			expect(parsed[3].items).toHaveLength(2);
		}
		expect(parsed[4]).toMatchObject({ type: 'list', ordered: false });
		expect(parsed[5]).toEqual({ type: 'code', language: 'bash', code: 'bun test' });

		expect(extractBlogOutline(rawBlocks)).toEqual([
			{ label: 'Architecture Notes', id: 'architecture-notes' }
		]);
		expect(estimateReadingMinutes(rawBlocks)).toBe(1);
	});
});
