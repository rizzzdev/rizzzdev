/** Counter module-scope — id bertambah per panggilan, deterministik (SSR-safe). */
let counter = 0;

/**
 * ID unik per panggilan (mis. `admin-field-0`, `admin-field-1`) — dipakai id
 * input/label editor admin agar tetap berasosiasi. Deterministik per urutan
 * render, jadi aman untuk SSR/hydration.
 */
export const nextUniqueId = (prefix: string): string => `${prefix}-${counter++}`;
