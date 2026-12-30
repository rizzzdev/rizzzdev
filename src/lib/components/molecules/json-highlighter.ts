export type JsonTokenType =
	| 'key'
	| 'string'
	| 'number'
	| 'boolean'
	| 'null'
	| 'punctuation'
	| 'whitespace';

export interface JsonToken {
	type: JsonTokenType;
	value: string;
}

const TOKEN_PATTERN =
	/("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|[{}[\],:]|\s+)/g;

export function tokenizePrettyJson(value: unknown): {
	formattedText: string;
	lines: JsonToken[][];
} {
	const formattedText = JSON.stringify(value ?? {}, null, 2) ?? '{}';
	const rawLines = formattedText.split('\n');

	const lines = rawLines.map((lineText) => {
		const tokens: JsonToken[] = [];
		let lastIndex = 0;

		for (const match of lineText.matchAll(TOKEN_PATTERN)) {
			const matchIndex = match.index ?? 0;
			if (matchIndex > lastIndex) {
				tokens.push({ type: 'whitespace', value: lineText.slice(lastIndex, matchIndex) });
			}

			const rawToken = match[0];
			if (/^\s+$/.test(rawToken)) {
				tokens.push({ type: 'whitespace', value: rawToken });
			} else if (rawToken.startsWith('"')) {
				if (rawToken.endsWith(':')) {
					const colonIndex = rawToken.lastIndexOf(':');
					tokens.push({ type: 'key', value: rawToken.slice(0, colonIndex) });
					tokens.push({ type: 'punctuation', value: rawToken.slice(colonIndex) });
				} else {
					tokens.push({ type: 'string', value: rawToken });
				}
			} else if (rawToken === 'true' || rawToken === 'false') {
				tokens.push({ type: 'boolean', value: rawToken });
			} else if (rawToken === 'null') {
				tokens.push({ type: 'null', value: rawToken });
			} else if (/^[{}[\],:]$/.test(rawToken)) {
				tokens.push({ type: 'punctuation', value: rawToken });
			} else {
				tokens.push({ type: 'number', value: rawToken });
			}

			lastIndex = matchIndex + rawToken.length;
		}

		if (lastIndex < lineText.length) {
			tokens.push({ type: 'whitespace', value: lineText.slice(lastIndex) });
		}

		return tokens;
	});

	return { formattedText, lines };
}
