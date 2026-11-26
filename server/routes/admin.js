import express from 'express';
import { db, j, n } from '../db/index.js';
import { config } from '../config.js';
import { requireAdmin, createSession, destroySession } from '../lib/auth.js';
import { rateLimit, verifyPassword, hashPassword, uuid } from '../lib/security.js';
import { v, validate } from '../lib/validate.js';
import { audit } from '../lib/audit.js';
import { spacesEnabled, presignGet } from '../lib/spaces.js';
import { forwardEvent, trackingStatus } from '../tracking/forward.js';
import { initiatePayment } from '../payments/service.js';
import { adapters } from '../payments/adapters.js';
import fs from 'node:fs';
import path from 'node:path';
import { catalogRows, adRows, toCsv, adsDir, CATALOG_COLUMNS } from '../marketing.js';

export const router = express.Router();
const STATUSES = ['new', 'contacted', 'qualified', 'consultation_booked', 'proposal_sent', 'won', 'lost', 'spam'];
const any = requireAdmin(['owner', 'admin', 'viewer']);
const editor = requireAdmin(['owner', 'admin']);
const owner = requireAdmin(['owner']);
const since = (days) => new Date(Date.now() - Number(days || 30) * 864e5).toISOString();

// ------------------------------------------------------------------ Auth
router.post('/login', rateLimit({ name: 'login', windowMs: 15 * 60_000, max: 8, key: (req) => `${req.ip}:${String(req.body?.email || '').toLowerCase()}`, message: 'Too many sign-in attempts. Try again in 15 minutes.' }), async (req, res) => {
  const { email, password } = validate({ email: v.email(), password: v.string({ max: 200 }) }, req.body);
  const user = await db.one('SELECT * FROM admin_users WHERE email = $1', [email]);
  // Always run a hash comparison to keep timing similar whether or not the user exists.
  const ok = verifyPassword(password, user?.password_hash || 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==');
  if (!user || !ok || !Number(user.active)) {
    await audit(req, 'auth.login_failed', { meta: { email }, actor: null });
    return res.status(401).json({ error: 'Incorrect email or password' });
  }
  const csrf = await createSession(res, user, req);
  await audit(req, 'auth.login', { actor: user });
  res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role }, csrf });
});

router.post('/logout', any, async (req, res) => {
  await destroySession(req, res);
  await audit(req, 'auth.logout');
  res.json({ ok: true });
});

router.get('/me', any, (req, res) => res.json({ user: req.user, csrf: req.csrf }));

// ------------------------------------------------------------------ Overview
router.get('/overview', any, async (req, res) => {
  const from = since(req.query.days);
  const real = "status <> 'spam'";
  const [totals, byStatus, byService, bySource, daily, recent, followUps, pay, evs] = await Promise.all([
    db.one(`SELECT COUNT(*) AS total,
              SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_count,
              SUM(CASE WHEN status IN ('qualified','consultation_booked','proposal_sent','won') THEN 1 ELSE 0 END) AS qualified,
              SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) AS won
            FROM leads WHERE ${real} AND created_at >= $1`, [from]),
    db.many(`SELECT status, COUNT(*) AS c FROM leads WHERE created_at >= $1 GROUP BY status`, [from]),
    db.many(`SELECT service, COUNT(*) AS c FROM leads WHERE ${real} AND created_at >= $1 GROUP BY service ORDER BY c DESC`, [from]),
    db.many(`SELECT COALESCE(utm_source, '(direct)') AS source, COALESCE(utm_medium, '(none)') AS medium, COUNT(*) AS c FROM leads WHERE ${real} AND created_at >= $1 GROUP BY utm_source, utm_medium ORDER BY c DESC LIMIT 8`, [from]),
    db.many(`SELECT SUBSTR(CAST(created_at AS TEXT), 1, 10) AS day, COUNT(*) AS c FROM leads WHERE ${real} AND created_at >= $1 GROUP BY SUBSTR(CAST(created_at AS TEXT), 1, 10) ORDER BY day`, [from]),
    db.many(`SELECT id, reference, name, service, country, status, utm_source, created_at FROM leads WHERE ${real} ORDER BY created_at DESC LIMIT 6`),
    db.many(`SELECT id, reference, name, follow_up_at, status FROM leads WHERE follow_up_at IS NOT NULL AND status NOT IN ('won','lost','spam') ORDER BY follow_up_at ASC LIMIT 6`),
    db.one(`SELECT COUNT(*) AS c, SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid FROM payments WHERE context = 'live' AND created_at >= $1`, [from]),
    db.many(`SELECT name, COUNT(*) AS c FROM events WHERE created_at >= $1 GROUP BY name ORDER BY c DESC`, [from]),
  ]);
  res.json({
    totals: { total: n(totals.total), new: n(totals.new_count), qualified: n(totals.qualified), won: n(totals.won) },
    byStatus: byStatus.map((r) => ({ status: r.status, count: n(r.c) })),
    byService: byService.map((r) => ({ service: r.service, count: n(r.c) })),
    bySource: bySource.map((r) => ({ source: r.source, medium: r.medium, count: n(r.c) })),
    daily: daily.map((r) => ({ day: r.day, count: n(r.c) })),
    recent, followUps,
    payments: { count: n(pay.c), paid: n(pay.paid) },
    events: evs.map((r) => ({ name: r.name, count: n(r.c) })),
  });
});

// ------------------------------------------------------------------ Leads
router.get('/leads', any, async (req, res) => {
  const where = []; const params = [];
  const add = (sql, val) => { params.push(val); where.push(sql.replace('?', `$${params.length}`)); };
  if (req.query.status && STATUSES.includes(req.query.status)) add('status = ?', req.query.status);
  else if (req.query.status !== 'all') where.push("status <> 'spam'");
  if (req.query.service) add('service = ?', String(req.query.service));
  if (req.query.source) add("COALESCE(utm_source, '(direct)') = ?", String(req.query.source));
  if (req.query.q) {
    const t = `%${String(req.query.q).toLowerCase().slice(0, 80)}%`;
    params.push(t); const i = params.length;
    where.push(`(LOWER(name) LIKE $${i} OR LOWER(email) LIKE $${i} OR LOWER(reference) LIKE $${i} OR LOWER(phone) LIKE $${i})`);
  }
  const page = Math.max(1, Number(req.query.page) || 1); const size = 25;
  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows, count] = await Promise.all([
    db.many(`SELECT id, reference, name, email, phone, country, service, budget, status, utm_source, utm_medium, utm_campaign, follow_up_at, created_at FROM leads ${w} ORDER BY created_at DESC LIMIT ${size} OFFSET ${(page - 1) * size}`, params),
    db.one(`SELECT COUNT(*) AS c FROM leads ${w}`, params),
  ]);
  res.json({ rows, total: n(count.c), page, pageSize: size });
});

router.get('/leads.csv', editor, async (req, res) => {
  const rows = await db.many("SELECT reference, created_at, name, email, phone, country, service, budget, contact_method, status, utm_source, utm_medium, utm_campaign, utm_content, utm_term, first_source, first_medium, first_campaign, source_page FROM leads WHERE status <> 'spam' ORDER BY created_at DESC");
  const cols = Object.keys(rows[0] || { reference: '' });
  const cell = (x) => { const s = x == null ? '' : x instanceof Date ? x.toISOString() : String(x); const safe = /^[=+\-@]/.test(s) ? `'${s}` : s; return `"${safe.replace(/"/g, '""')}"`; };
  await audit(req, 'leads.export', { meta: { count: rows.length } });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="qelvion-leads-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send([cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n'));
});

router.get('/leads/:id', any, async (req, res) => {
  const lead = await db.one('SELECT * FROM leads WHERE id = $1', [req.params.id]);
  if (!lead) return res.status(404).json({ error: 'Not found' });
  const [notes, events, payments] = await Promise.all([
    db.many('SELECT id, author, body, created_at FROM lead_notes WHERE lead_id = $1 ORDER BY created_at DESC', [lead.id]),
    db.many('SELECT id, event_id, name, source, forwarded, created_at FROM events WHERE lead_id = $1 ORDER BY created_at DESC', [lead.id]),
    db.many('SELECT id, amount, status, receipt, reference, created_at FROM payments WHERE lead_id = $1 ORDER BY created_at DESC', [lead.id]),
  ]);
  for (const k of ['first_touch', 'last_touch', 'click_ids', 'consent']) lead[k] = j(lead[k]);
  delete lead.ip_hash;
  res.json({ lead, notes, events: events.map((e) => ({ ...e, forwarded: j(e.forwarded) })), payments, attachment: !!lead.attachment_key && spacesEnabled() });
});

router.get('/leads/:id/attachment', any, async (req, res) => {
  const lead = await db.one('SELECT attachment_key FROM leads WHERE id = $1', [req.params.id]);
  if (!lead?.attachment_key || !spacesEnabled()) return res.status(404).json({ error: 'No attachment' });
  await audit(req, 'leads.attachment_view', { entity: 'lead', entityId: req.params.id });
  res.redirect(presignGet(lead.attachment_key, { expires: 60 }));
});

router.patch('/leads/:id', editor, async (req, res) => {
  const lead = await db.one('SELECT * FROM leads WHERE id = $1', [req.params.id]);
  if (!lead) return res.status(404).json({ error: 'Not found' });
  const b = req.body || {};
  const sets = []; const params = []; const changes = {};
  const set = (col, val) => { params.push(val); sets.push(`${col} = $${params.length}`); changes[col] = val; };
  if (b.status !== undefined) { if (!STATUSES.includes(b.status)) return res.status(400).json({ error: 'Invalid status' }); set('status', b.status); set('is_spam', b.status === 'spam' ? 1 : 0); }
  if (b.follow_up_at !== undefined) { const d = b.follow_up_at ? new Date(b.follow_up_at) : null; if (d && isNaN(d)) return res.status(400).json({ error: 'Invalid date' }); set('follow_up_at', d ? d.toISOString() : null); }
  if (b.assigned_to !== undefined) set('assigned_to', b.assigned_to || null);
  if (!sets.length) return res.json({ ok: true });
  set('updated_at', new Date().toISOString());
  params.push(lead.id);
  await db.query(`UPDATE leads SET ${sets.join(', ')} WHERE id = $${params.length}`, params);
  await audit(req, 'leads.update', { entity: 'lead', entityId: lead.id, meta: { from: lead.status, ...changes } });

  // Offline conversion events: tell ad platforms which leads became qualified / booked (consent permitting).
  if (b.status && b.status !== lead.status && ['qualified', 'consultation_booked'].includes(b.status)) {
    const eventId = `${lead.id}:${b.status}`;
    const consent = j(lead.consent); const clickIds = j(lead.click_ids);
    const forwarded = await forwardEvent({ name: b.status === 'qualified' ? 'qualified_lead' : 'consultation_booked', eventId, actionSource: 'system_generated', url: `${config.siteUrl}${lead.source_page || ''}`, consent, clickIds, user: { email: lead.email, phone: lead.phone, country: lead.country, externalId: lead.id }, custom: { content_name: lead.service } });
    await db.query('INSERT INTO events (id, event_id, name, source, params, consent, forwarded, lead_id, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [uuid(), eventId, b.status === 'qualified' ? 'qualified_lead' : 'consultation_booked', 'server', JSON.stringify({ service: lead.service }), consent ? JSON.stringify(consent) : null, JSON.stringify(forwarded), lead.id, new Date().toISOString()]);
  }
  res.json({ ok: true });
});

router.post('/leads/:id/notes', editor, async (req, res) => {
  const { body } = validate({ body: v.string({ min: 1, max: 4000 }) }, req.body);
  const lead = await db.one('SELECT id FROM leads WHERE id = $1', [req.params.id]);
  if (!lead) return res.status(404).json({ error: 'Not found' });
  const note = { id: uuid(), body, author: req.user.name, created_at: new Date().toISOString() };
  await db.query('INSERT INTO lead_notes (id, lead_id, author_id, author, body, created_at) VALUES ($1,$2,$3,$4,$5,$6)', [note.id, lead.id, req.user.id, req.user.name, body, note.created_at]);
  await audit(req, 'leads.note', { entity: 'lead', entityId: lead.id });
  res.status(201).json(note);
});

// ------------------------------------------------------------------ Attribution report
router.get('/attribution', any, async (req, res) => {
  const from = since(req.query.days || 90);
  const model = req.query.model === 'first' ? 'first' : 'last';
  const s = model === 'first' ? 'first_source' : 'utm_source'; const m = model === 'first' ? 'first_medium' : 'utm_medium'; const c = model === 'first' ? 'first_campaign' : 'utm_campaign';
  const rows = await db.many(
    `SELECT COALESCE(${s}, '(direct)') AS source, COALESCE(${m}, '(none)') AS medium, COALESCE(${c}, '—') AS campaign,
       COUNT(*) AS leads,
       SUM(CASE WHEN status IN ('qualified','consultation_booked','proposal_sent','won') THEN 1 ELSE 0 END) AS qualified,
       SUM(CASE WHEN status IN ('consultation_booked','proposal_sent','won') THEN 1 ELSE 0 END) AS booked,
       SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) AS won
     FROM leads WHERE status <> 'spam' AND created_at >= $1
     GROUP BY ${s}, ${m}, ${c} ORDER BY leads DESC LIMIT 100`, [from]);
  res.json({ model, rows: rows.map((r) => ({ ...r, leads: n(r.leads), qualified: n(r.qualified), booked: n(r.booked), won: n(r.won) })) });
});

// ------------------------------------------------------------------ Events / tracking diagnostics
router.get('/events', any, async (req, res) => {
  const params = []; let w = '';
  if (req.query.name) { params.push(String(req.query.name)); w = 'WHERE name = $1'; }
  const rows = await db.many(`SELECT id, event_id, name, source, page_path, params, consent, forwarded, lead_id, created_at FROM events ${w} ORDER BY created_at DESC LIMIT 200`, params);
  res.json({ status: trackingStatus(), rows: rows.map((r) => ({ ...r, params: j(r.params), consent: j(r.consent), forwarded: j(r.forwarded) })) });
});

// ------------------------------------------------------------------ Payments
router.get('/payments', any, async (req, res) => {
  const ctx = req.query.context === 'demo' ? 'demo' : req.query.context === 'live' ? 'live' : null;
  const rows = await db.many(`SELECT id, provider, context, reference, description, amount, currency, phone_masked, status, receipt, result_code, result_desc, checkout_request_id, created_at, verified_at FROM payments ${ctx ? 'WHERE context = $1' : ''} ORDER BY created_at DESC LIMIT 200`, ctx ? [ctx] : []);
  const sum = await db.one("SELECT SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending, SUM(CASE WHEN status IN ('failed','cancelled','timeout') THEN 1 ELSE 0 END) AS failed FROM payments WHERE context = 'live'");
  res.json({ provider: config.payments.provider, providers: Object.fromEntries(Object.entries(adapters).map(([k, a]) => [k, a.configured ? a.configured() : true])), summary: { paid: n(sum.paid), pending: n(sum.pending), failed: n(sum.failed) }, rows });
});

router.post('/payments/request', editor, async (req, res) => {
  const data = validate({ amount: v.int({ min: 1, max: 1_000_000 }), phone: v.phone(), reference: v.string({ max: 40, pattern: /^[\w\-]+$/ }), description: v.string({ required: false, max: 60 }), lead_id: v.string({ required: false, max: 64 }) }, { ...req.body, amount: Math.round(Number(req.body?.amount)) });
  const provider = config.payments.provider;
  const r = await initiatePayment({ context: provider.startsWith('simulated') ? 'demo' : 'live', provider, amount: data.amount, phone: data.phone, reference: data.reference, description: data.description, leadId: data.lead_id || null, createdBy: req.user.email });
  await audit(req, 'payments.request', { entity: 'payment', entityId: r.id, meta: { amount: data.amount, reference: data.reference, provider } });
  res.status(201).json(r);
});

// ------------------------------------------------------------------ Audit log
router.get('/audit', any, async (req, res) => {
  const rows = await db.many('SELECT id, actor_email, action, entity, entity_id, meta, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 300');
  res.json({ rows: rows.map((r) => ({ ...r, meta: j(r.meta) })) });
});

// ------------------------------------------------------------------ Users (owner only)
router.get('/users', any, async (req, res) => {
  res.json({ rows: await db.many('SELECT id, email, name, role, active, created_at, last_login_at FROM admin_users ORDER BY created_at') });
});

router.post('/users', owner, async (req, res) => {
  const d = validate({ email: v.email(), name: v.string({ min: 2, max: 80 }), role: v.oneOf(['owner', 'admin', 'viewer']), password: v.string({ min: 12, max: 200, msg: 'Password must be at least 12 characters.' }) }, req.body);
  if (await db.one('SELECT id FROM admin_users WHERE email = $1', [d.email])) return res.status(409).json({ error: 'A user with that email already exists' });
  const id = uuid();
  await db.query('INSERT INTO admin_users (id, email, name, password_hash, role, active, created_at) VALUES ($1,$2,$3,$4,$5,1,$6)', [id, d.email, d.name, hashPassword(d.password), d.role, new Date().toISOString()]);
  await audit(req, 'users.create', { entity: 'admin_user', entityId: id, meta: { email: d.email, role: d.role } });
  res.status(201).json({ id });
});

router.patch('/users/:id', owner, async (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'You cannot change your own role or status' });
  const b = req.body || {};
  if (b.active !== undefined) await db.query('UPDATE admin_users SET active = $1 WHERE id = $2', [b.active ? 1 : 0, req.params.id]);
  if (b.role && ['owner', 'admin', 'viewer'].includes(b.role)) await db.query('UPDATE admin_users SET role = $1 WHERE id = $2', [b.role, req.params.id]);
  if (b.active === false) await db.query('DELETE FROM sessions WHERE user_id = $1', [req.params.id]);
  await audit(req, 'users.update', { entity: 'admin_user', entityId: req.params.id, meta: b });
  res.json({ ok: true });
});

// ------------------------------------------------------------------ Settings / integration status (no secrets returned)
router.get('/settings', any, async (req, res) => {
  const t = trackingStatus();
  res.json({
    environment: config.env, database: db.kind, siteUrl: config.siteUrl,
    integrations: [
      { name: 'PostgreSQL (DigitalOcean Managed)', ok: db.kind === 'postgres', note: db.kind === 'postgres' ? 'Connected' : 'Using embedded SQLite (development only)' },
      { name: 'DigitalOcean Spaces uploads', ok: spacesEnabled(), note: spacesEnabled() ? `Bucket ${config.spaces.bucket}` : 'Set SPACES_* variables' },
      { name: 'Admin email (Resend)', ok: !!config.notify.resendKey, note: config.notify.resendKey ? `To ${config.notify.adminEmail}` : 'Set RESEND_API_KEY' },
      { name: 'Admin webhook (Slack/Discord)', ok: !!config.notify.webhookUrl, note: config.notify.webhookUrl ? 'Configured' : 'Set ADMIN_WEBHOOK_URL' },
      { name: 'Meta Conversions API', ok: t.meta, note: t.meta ? (config.tracking.metaTestCode ? 'Test event code active' : 'Live') : 'Set META_PIXEL_ID + META_CAPI_ACCESS_TOKEN' },
      { name: 'TikTok Events API', ok: t.tiktok, note: t.tiktok ? (config.tracking.tiktokTestCode ? 'Test event code active' : 'Live') : 'Set TIKTOK_PIXEL_ID + TIKTOK_ACCESS_TOKEN' },
      { name: 'GA4 Measurement Protocol', ok: t.ga4, note: t.ga4 ? 'Configured' : 'Set GA4_MEASUREMENT_ID + GA4_API_SECRET' },
      { name: `Payments (${config.payments.provider})`, ok: config.payments.provider === 'simulated' || !!adapters[config.payments.provider]?.configured?.(), note: config.payments.provider === 'simulated' ? 'Simulation mode — no live payments' : 'Provider credentials present (not proof of a tested live integration)' },
    ],
    trackingDryRun: t.dryRun,
  });
});

// ------------------------------------------------------------------ Marketing exports (Meta Business Suite) — see server/marketing.js
router.get('/marketing/assets', any, (req, res) => {
  const dir = adsDir();
  const files = dir ? fs.readdirSync(dir).filter((f) => /\.(mp4|jpg|png)$/.test(f)).sort() : [];
  res.json({ siteUrl: config.siteUrl, publicUrl: /^https:\/\//.test(config.siteUrl), files: files.map((f) => ({ name: f, url: `/media/ads/${f}`, size: fs.statSync(path.join(dir, f)).size })) });
});

router.post('/marketing/catalog.csv', editor, async (req, res) => {
  const currency = req.body?.currency === 'USD' ? 'USD' : 'KES';
  const prices = req.body?.prices && typeof req.body.prices === 'object' ? req.body.prices : {};
  const rows = catalogRows({ currency, prices, siteUrl: config.siteUrl });
  if (!rows.length) return res.status(400).json({ error: 'Add a "starting from" price for at least one service — Meta requires a price on every catalog item.' });
  await audit(req, 'marketing.catalog_export', { meta: { currency, count: rows.length } });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="qelvion-meta-catalog-${currency.toLowerCase()}.csv"`);
  res.send(toCsv(CATALOG_COLUMNS, rows));
});

router.get('/marketing/ads.csv', any, async (req, res) => {
  const market = req.query.market === 'INTL' ? 'INTL' : 'KE';
  const rows = adRows({ market, siteUrl: config.siteUrl });
  await audit(req, 'marketing.ads_export', { meta: { market } });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="qelvion-meta-ad-copy-${market.toLowerCase()}.csv"`);
  res.send(toCsv(Object.keys(rows[0]), rows));
});
