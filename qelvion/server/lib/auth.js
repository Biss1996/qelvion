import { db } from '../db/index.js';
import { config } from '../config.js';
import { parseCookies, randomToken, sha256, setCookie, hashIp, safeEqual, uuid, hashPassword } from './security.js';

const COOKIE = config.isProd ? '__Host-q_admin' : 'q_admin';
const TTL_HOURS = 12;

export async function createSession(res, user, req) {
  const token = randomToken(32);
  const csrf = randomToken(24);
  const now = new Date();
  await db.query('INSERT INTO sessions (id, user_id, csrf_token, ip_hash, user_agent, created_at, expires_at) VALUES ($1,$2,$3,$4,$5,$6,$7)',
    [sha256(token), user.id, csrf, hashIp(req.ip), String(req.headers['user-agent'] || '').slice(0, 300), now.toISOString(), new Date(now.getTime() + TTL_HOURS * 3600_000).toISOString()]);
  await db.query('UPDATE admin_users SET last_login_at = $1 WHERE id = $2', [now.toISOString(), user.id]);
  setCookie(res, COOKIE, token, { maxAge: TTL_HOURS * 3600 });
  return csrf;
}

export async function destroySession(req, res) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (token) await db.query('DELETE FROM sessions WHERE id = $1', [sha256(token)]);
  setCookie(res, COOKIE, '', { maxAge: 0 });
}

/** Loads req.user from the session cookie. Enforces CSRF token on state-changing requests. */
export function requireAdmin(roles = ['owner', 'admin', 'viewer']) {
  return async (req, res, next) => {
    const token = parseCookies(req.headers.cookie)[COOKIE];
    if (!token) return res.status(401).json({ error: 'Not signed in' });
    const s = await db.one(
      `SELECT s.id AS sid, s.csrf_token, s.expires_at, u.id, u.email, u.name, u.role, u.active
       FROM sessions s JOIN admin_users u ON u.id = s.user_id WHERE s.id = $1`, [sha256(token)]);
    if (!s || !Number(s.active) || new Date(s.expires_at) < new Date()) return res.status(401).json({ error: 'Session expired' });
    if (!['GET', 'HEAD'].includes(req.method) && !safeEqual(req.headers['x-csrf-token'] || '', s.csrf_token)) return res.status(403).json({ error: 'Invalid CSRF token' });
    if (!roles.includes(s.role)) return res.status(403).json({ error: 'You do not have permission to do that' });
    req.user = { id: s.id, email: s.email, name: s.name, role: s.role };
    req.csrf = s.csrf_token;
    next();
  };
}

/** Create the first administrator from ADMIN_EMAIL / ADMIN_PASSWORD if no admin exists yet. */
export async function ensureFirstAdmin(log = console) {
  const row = await db.one('SELECT COUNT(*) AS c FROM admin_users');
  if (Number(row.c) > 0) return;
  let { email, password, name } = config.admin;
  if (!email || !password) {
    if (config.isProd) { log.warn('[auth] No admin user exists. Set ADMIN_EMAIL and ADMIN_PASSWORD and restart to create one.'); return; }
    email = 'admin@qelvion.local'; password = 'ChangeMe-Qelvion-2026!';
    log.warn(`[auth] Created development admin ${email} / ${password} — set ADMIN_EMAIL and ADMIN_PASSWORD in .env for your own.`);
  }
  if (password.length < 12) { log.error('[auth] ADMIN_PASSWORD must be at least 12 characters. Admin not created.'); return; }
  await db.query('INSERT INTO admin_users (id, email, name, password_hash, role, active, created_at) VALUES ($1,$2,$3,$4,$5,1,$6)',
    [uuid(), email.toLowerCase(), name, hashPassword(password), 'owner', new Date().toISOString()]);
  log.info(`[auth] Created owner account for ${email}`);
}

export async function purgeExpiredSessions() {
  await db.query('DELETE FROM sessions WHERE expires_at < $1', [new Date().toISOString()]);
}
