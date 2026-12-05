export interface CopyPart {
	text: string;
	em: boolean;
}

/**
 * Split copy into plain/highlight parts. Text wrapped in `~…~` renders as the
 * serif italic highlight (e.g. "Code as ~solutions~."). Any number of markers
 * per string is supported; unpaired markers are left as plain text.
 */
export function copyParts(text: string): CopyPart[] {
	// unpaired marker (odd count) → degrade to plain text instead of a stray highlight
	if ((text.match(/~/g) ?? []).length % 2 !== 0) return [{ text, em: false }];
	const parts = text.split(/~(.*?)~/g);
	const result: CopyPart[] = [];
	for (let index = 0; index < parts.length; index++) {
		if (parts[index] === '') continue;
		result.push({ text: parts[index], em: index % 2 === 1 });
	}
	return result;
}
