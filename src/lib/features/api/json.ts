/**
 * Nilai JSON apa pun — tipe terdefinisi untuk data tak tepercaya dari
 * `JSON.parse` / `response.json()` di batas parsing API. Pengganti `unknown`
 * di semua parser: tetap wajib type-guard, tapi bentuknya eksplisit.
 */
export type JsonValue =
	string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

/**
 * Cast nilai JSON yang sudah lolos validasi struktural ke tipe target.
 * Satu-satunya jembatan di batas parsing — bentuk dijamin kontrak API
 * (pasca pemeriksaan `Array.isArray`/`isRecord` di atasnya), jadi aman.
 */
export const asTrusted = <T>(value: JsonValue): T => value as T;
