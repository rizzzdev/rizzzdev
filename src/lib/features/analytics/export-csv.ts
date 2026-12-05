/** Escape satu sel CSV (kutip ganda + pembungkus). */
const escapeCsvCell = (value: string): string => `"${value.replace(/"/g, '""')}"`;

/** Susun CSV dari header + baris (CRLF, semua sel dikutip). */
export function toCsv(header: readonly string[], rows: readonly (readonly string[])[]): string {
	const allRows = [header, ...rows];
	return allRows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}

/** Picu unduhan file teks (CSV) di browser — tanpa library. */
export function downloadTextFile(filename: string, content: string): void {
	const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);
}

/** Nama file export dengan tanggal hari ini (mis. `inquiries-2026-08-15.csv`). */
export function datedFilename(prefix: string): string {
	const today = new Date().toISOString().slice(0, 10);
	return `${prefix}-${today}.csv`;
}
