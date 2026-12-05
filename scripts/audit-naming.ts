import { readdirSync, statSync, readFileSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';

function getAllSourceFiles(dir: string): string[] {
	const results: string[] = [];
	const entries = readdirSync(dir);

	for (const entry of entries) {
		const fullPath = join(dir, entry);
		const stat = statSync(fullPath);

		if (stat.isDirectory()) {
			if (entry !== 'node_modules' && entry !== '.svelte-kit' && entry !== 'generated') {
				results.push(...getAllSourceFiles(fullPath));
			}
		} else if (stat.isFile()) {
			const ext = extname(fullPath);
			if (ext === '.ts' || ext === '.js' || ext === '.svelte') {
				results.push(fullPath);
			}
		}
	}

	return results;
}

const sourceFiles = getAllSourceFiles(resolve('src'));
console.log(`Auditing ${sourceFiles.length} source files for meaningful names...`);

// Disallowed patterns
const singleLetterVarRegex = /\b(let|const|var)\s+([a-zA-Z])\s*[:=]/g;
const catchSingleLetterRegex = /catch\s*\(\s*([a-zA-Z])\s*(:[^)]+)?\)/g;
const arrowSingleLetterRegex = /\(\s*([a-zA-Z])\s*(:[^)]+)?\)\s*=>/g;
const forbiddenVarRegex = /\b(let|const|var)\s+(res|req|err|cb|acc|val)\s*[:=]/gi;
const catchForbiddenRegex = /catch\s*\(\s*(res|req|err|cb|acc|val)\s*(:[^)]+)?\)/gi;

interface Violation {
	file: string;
	line: number;
	rule: string;
	snippet: string;
}

const violations: Violation[] = [];

for (const filePath of sourceFiles) {
	const content = readFileSync(filePath, 'utf-8');
	const lines = content.split('\n');

	lines.forEach((lineText, index) => {
		const lineNumber = index + 1;
		const trimmed = lineText.trim();
		if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
			return;
		}

		let match: RegExpExecArray | null;

		// 1. Single letter variable
		const singleLetVar = new RegExp(singleLetterVarRegex);
		while ((match = singleLetVar.exec(lineText)) !== null) {
			violations.push({
				file: filePath.replace(resolve('.') + '\\', '').replace(resolve('.') + '/', ''),
				line: lineNumber,
				rule: `Single letter variable declaration '${match[2]}'`,
				snippet: trimmed
			});
		}

		// 2. Catch single letter
		const catchSingle = new RegExp(catchSingleLetterRegex);
		while ((match = catchSingle.exec(lineText)) !== null) {
			violations.push({
				file: filePath.replace(resolve('.') + '\\', '').replace(resolve('.') + '/', ''),
				line: lineNumber,
				rule: `Single letter catch variable '${match[1]}'`,
				snippet: trimmed
			});
		}

		// 3. Arrow single letter
		const arrowSingle = new RegExp(arrowSingleLetterRegex);
		while ((match = arrowSingle.exec(lineText)) !== null) {
			violations.push({
				file: filePath.replace(resolve('.') + '\\', '').replace(resolve('.') + '/', ''),
				line: lineNumber,
				rule: `Single letter arrow parameter '${match[1]}'`,
				snippet: trimmed
			});
		}

		// 4. Forbidden variable abbreviation
		const forbVar = new RegExp(forbiddenVarRegex);
		while ((match = forbVar.exec(lineText)) !== null) {
			violations.push({
				file: filePath.replace(resolve('.') + '\\', '').replace(resolve('.') + '/', ''),
				line: lineNumber,
				rule: `Forbidden abbreviation '${match[2]}'`,
				snippet: trimmed
			});
		}

		// 5. Catch forbidden abbreviation
		const catchForb = new RegExp(catchForbiddenRegex);
		while ((match = catchForb.exec(lineText)) !== null) {
			violations.push({
				file: filePath.replace(resolve('.') + '\\', '').replace(resolve('.') + '/', ''),
				line: lineNumber,
				rule: `Forbidden catch abbreviation '${match[1]}'`,
				snippet: trimmed
			});
		}
	});
}

if (violations.length === 0) {
	console.log('✅ ZERO NAMING VIOLATIONS! Clean code naming compliance 100%.');
	process.exit(0);
} else {
	console.error(`❌ FOUND ${violations.length} NAMING VIOLATIONS:`);
	violations.forEach((violation) => {
		console.error(
			`  - ${violation.file}:${violation.line} -> [${violation.rule}] "${violation.snippet}"`
		);
	});
	process.exit(1);
}
