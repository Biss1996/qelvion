import crypto from 'node:crypto';
import { config } from '../config.js';

// ---------- Password hashing (scrypt, no native deps) ----------
const N = 16384, R = 8, P = 1, KEYLEN = 64;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, KEYLEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export function verifyPassword(password, stored) {
  try {
    const [algo, n, r, p, saltB64, hashB64] = String(stored).split('$');
    if (algo !== 'scrypt') return false;
    const expected = Buffer.from(hashB64, 'base64');
    const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64'), expected.length, { N: +n, r: +r, p: +p, maxmem: 64 * 1024 * 1024 });
    return crypto.timingSafeEqual(expected, actual);
  } catch { return false; }
}

// ---------- Tokens & hashing ----------
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');
export const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
export const hashIp = (ip) => (ip ? sha256(`${config.ipHashSalt}:${ip}`).slice(0, 32) : null);
export const uuid = () => crypto.randomUUID();
export function safeEqual(a, b) {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// ---------- Cookies ----------
export function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (!k) continue;
    try { out[k] = decodeURIComponent(part.slice(i + 1).trim()); } catch { out[k] = part.slice(i + 1).trim(); }
  }
  return out;
}

export function setCookie(res, name, value, { maxAge, httpOnly = true, sameSite = 'Strict', path = '/', secure = config.isProd } = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`, `Path=${path}`, `SameSite=${sameSite}`];
  if (httpOnly) parts.push('HttpOnly');
  if (secure) parts.push('Secure');
  if (maxAge !== undefined) parts.push(`Max-Age=${Math.floor(maxAge)}`);
  const prev = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', [...(Array.isArray(prev) ? prev : prev ? [prev] : []), parts.join('; ')]);
}

// ---------- Security headers ----------
export function securityHeaders() {
  const spaces = config.spaces.bucket && config.spaces.endpoint ? new URL(config.spaces.endpoint).host : '';
  const spacesSrc = spaces ? ` https://${config.spaces.bucket}.${spaces}` : '';
  const cdn = config.spaces.cdnUrl ? ` ${config.spaces.cdnUrl}` : '';
  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data: blob: https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com https://*.g.doubleclick.net https://www.facebook.com https://*.tiktok.com https://*.tiktokcdn.com" + cdn,
    "media-src 'self' blob:" + cdn,
    "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://analytics.tiktok.com https://*.tiktok.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://www.facebook.com https://*.tiktok.com https://*.tiktokw.us" + spacesSrc,
    "frame-src https://www.googletagmanager.com https://td.doubleclick.net https://www.facebook.com",
  ].join('; ');
  return (req, res, next) => {
    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    if (config.isProd) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
  };
}

// ---------- Rate limiting (in-memory sliding window) ----------
// For multiple app instances, move this to PostgreSQL or a managed Redis (DigitalOcean Managed Caching).
const buckets = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [k, arr] of buckets) { const keep = arr.filter((t) => now - t < 3600_000); if (keep.length) buckets.set(k, keep); else buckets.delete(k); }
}, 60_000).unref();

export function rateLimit({ windowMs, max, key = (req) => req.ip, name = 'rl', message = 'Too many requests, please try again later.' }) {
  return (req, res, next) => {
    const k = `${name}:${key(req)}`;
    const now = Date.now();
    const arr = (buckets.get(k) || []).filter((t) => now - t < windowMs);
    if (arr.length >= max) {
      res.setHeader('Retry-After', Math.ceil((windowMs - (now - arr[0])) / 1000));
      return res.status(429).json({ error: message });
    }
    arr.push(now);
    buckets.set(k, arr);
    next();
  };
}

/** Reject cross-site state-changing requests (defence in depth alongside SameSite cookies + CSRF tokens). */
export function sameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (!origin) return next(); // non-browser clients (e.g. payment callbacks) are authenticated separately
  try {
    const o = new URL(origin);
    const allowed = new Set([new URL(config.siteUrl).host, req.headers.host]);
    if (allowed.has(o.host)) return next();
  } catch { /* fallthrough */ }
  return res.status(403).json({ error: 'Cross-origin request blocked' });
}
