/** Shared by the middleware (Edge) and API routes (Node): Web Crypto only. */
export const ADMIN_COOKIE = 'nl_admin';

export async function adminToken(password: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('northlane-admin:' + password));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
/** Constant-time-ish string comparison. */
export function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
/** Password from an HTTP Basic Authorization header (any username). */
export function basicPassword(header: string | null) {
  if (!header?.startsWith('Basic ')) return null;
  try { const s = atob(header.slice(6)); return s.slice(s.indexOf(':') + 1); } catch { return null; }
}
/** True when the request carries the admin cookie or the admin password. */
export async function isAdmin(req: Request) {
  const pw = process.env.ADMIN_PASSWORD; if (!pw) return process.env.NODE_ENV !== 'production';
  const b = basicPassword(req.headers.get('authorization')); if (b && same(b, pw)) return true;
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)nl_admin=([a-f0-9]{64})/);
  return !!m && same(m[1]!, await adminToken(pw));
}
