/**
 * Formats a Date object or ISO string into deterministic Western Indonesia Time (WIB / UTC+7).
 */
export function formatToWIB(dateInput: Date | string | number | null | undefined): string {
	if (!dateInput) {
		return '-';
	}

	const dateObject =
		typeof dateInput === 'string' || typeof dateInput === 'number'
			? new Date(dateInput)
			: dateInput;

	if (isNaN(dateObject.getTime())) {
		return '-';
	}

	const formattedDateTime = new Intl.DateTimeFormat('id-ID', {
		timeZone: 'Asia/Jakarta',
		day: '2-digit',
		month: 'short',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		hour12: false
	}).format(dateObject);

	return `${formattedDateTime.replace(/\./g, ':')} WIB`;
}
