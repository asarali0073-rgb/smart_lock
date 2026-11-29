// Edge-safe (works in middleware and server actions): signed, expiring session cookie.
export const ADMIN_COOKIE = 'sl_admin';
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

const enc = new TextEncoder();

async function sign(data: string) {
  const secret = process.env.ADMIN_SESSION_SECRET ?? '';
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken() {
  const exp = String(Date.now() + SESSION_SECONDS * 1000);
  return `${exp}.${await sign(exp)}`;
}

export async function verifySessionToken(token?: string | null) {
  if (!token || !process.env.ADMIN_SESSION_SECRET) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await sign(exp));
}
