export interface ContactPayload {
	name: string;
	email: string;
	subject: string;
	message: string;
}

/** Opsi submit: API CMS (prioritas), Formspree (fallback), mailto (terakhir). */
export interface ContactSubmitOptions {
	apiBaseUrl: string;
	formspreeId: string;
	contactEmail: string;
	lang: 'en' | 'id';
}

export interface SubmitResult {
	ok: boolean;
	message: string;
}

/** Simpan inquiry ke API CMS (`POST /inquiries`). Fail-safe: tidak melempar. */
async function submitViaApi(
	payload: ContactPayload,
	options: ContactSubmitOptions
): Promise<SubmitResult> {
	try {
		const response = await fetch(`${options.apiBaseUrl}/api/v1/portfolio/inquiries`, {
			method: 'POST',
			headers: { 'content-type': 'application/json', accept: 'application/json' },
			body: JSON.stringify({ ...payload, lang: options.lang }),
			signal: AbortSignal.timeout(6000)
		});
		if (!response.ok) return { ok: false, message: '' };
		return { ok: true, message: "Message sent — I'll get back to you within 24 hours." };
	} catch {
		return { ok: false, message: '' };
	}
}

/** Kirim via Formspree (fallback saat API mati). */
async function submitViaFormspree(
	payload: ContactPayload,
	formspreeId: string
): Promise<SubmitResult> {
	const body = new FormData();
	body.append('name', payload.name.trim());
	body.append('email', payload.email.trim());
	body.append('subject', payload.subject.trim());
	body.append('message', payload.message.trim());

	try {
		const response = await fetch(`https://formspree.io/f/${formspreeId}`, {
			method: 'POST',
			body,
			headers: { Accept: 'application/json' }
		});
		if (!response.ok) return { ok: false, message: '' };
		return { ok: true, message: "Message sent — I'll get back to you within 24 hours." };
	} catch {
		return { ok: false, message: '' };
	}
}

/** Kirim via email client pengunjung (fallback terakhir). */
function submitViaMailto(payload: ContactPayload, contactEmail: string): SubmitResult {
	const subject = encodeURIComponent(payload.subject.trim());
	const bodyText = encodeURIComponent(
		`From: ${payload.name.trim()}\nEmail: ${payload.email.trim()}\n\n${payload.message.trim()}`
	);
	window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${bodyText}`;
	return { ok: true, message: 'Opening your email app…' };
}

/**
 * Submit pesan kontak — prioritas: API CMS → Formspree → mailto.
 * API menyimpan inquiry (tampil di dashboard admin) dan mengirim notifikasi
 * email; Formspree/mailto hanya fallback saat API tidak dapat dijangkau.
 * Mengembalikan status user-facing; tidak pernah melempar.
 */
export async function submitMessage(
	payload: ContactPayload,
	options: ContactSubmitOptions
): Promise<SubmitResult> {
	const apiResult = await submitViaApi(payload, options);
	if (apiResult.ok) return apiResult;

	if (options.formspreeId) {
		const formspreeResult = await submitViaFormspree(payload, options.formspreeId);
		if (formspreeResult.ok) return formspreeResult;
	}

	return submitViaMailto(payload, options.contactEmail);
}
