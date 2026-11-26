import express from 'express';
import { db } from '../db/index.js';
import { config } from '../config.js';
import { v, validate, normalizeMsisdn, isKenyanMobile, ValidationError } from '../lib/validate.js';
import { rateLimit, uuid, hashIp, safeEqual } from '../lib/security.js';
import { notifyNewLead } from '../lib/notify.js';
import { spacesEnabled, presignPut, ALLOWED_UPLOADS, MAX_UPLOAD_BYTES } from '../lib/spaces.js';
import { forwardEvent } from '../tracking/forward.js';
import { initiatePayment, handleCallback, publicView } from '../payments/service.js';
import { services } from '../../src/content/services.js';
import { countries } from '../../src/content/site.js';
import { demos } from '../../src/content/demos.js';

export const router = express.Router();

const EVENT_NAMES = ['page_view', 'service_view', 'demo_view', 'demo_interaction', 'demo_cta_click', 'whatsapp_click', 'contact_form_start', 'lead_submit', 'qualified_lead', 'consultation_booked', 'quote_requested'];
const SERVICE_SLUGS = [...services.map((s) => s.slug), 'not-sure'];
const COUNTRY_CODES = countries.map((c) => c.code);
const now = () => new Date().toISOString();

router.get('/health', async (req, res) => {
  try { await db.query('SELECT 1 AS ok'); res.json({ ok: true, db: db.kind, uptime: Math.round(process.uptime()) }); }
  catch (e) { res.status(503).json({ ok: false, error: 'database unavailable' }); }
});

router.get('/public-config', (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.json({ uploads: spacesEnabled() });
});

// ------------------------------------------------------------------ Leads
const leadLimiter = rateLimit({ name: 'lead', windowMs: 10 * 60_000, max: 6, message: 'Too many enquiries from this connection. Please wait a few minutes or contact us on WhatsApp.' });

function touchFields(t) {
  if (!t || typeof t !== 'object') return {};
  const s = (k) => (typeof t[k] === 'string' ? t[k].slice(0, 200) : null);
  return { source: s('utm_source'), medium: s('utm_medium'), campaign: s('utm_campaign'), content: s('utm_content'), term: s('utm_term') };
}

function makeReference() {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let r = ''; for (let i = 0; i < 4; i++) r += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `QLV-${ymd}-${r}`;
}

router.post('/leads', leadLimiter, async (req, res) => {
  const b = req.body || {};
  const data = validate({
    name: v.string({ min: 2, max: 120, msg: 'Please enter your name.' }),
    email: v.email(),
    phone: v.phone(),
    country: v.oneOf(COUNTRY_CODES),
    service: v.oneOf(SERVICE_SLUGS, { msg: 'Please choose a service.' }),
    description: v.string({ min: 10, max: 4000, msg: 'Tell us a little about your project (at least 10 characters).' }),
    budget_currency: v.oneOf(['KES', 'USD'], { msg: 'Choose KES or USD.' }),
    budget_amount: (val) => { if (val === undefined || val === null || val === '') throw 'Please enter your estimated budget.'; return v.int({ min: 1, max: 1_000_000_000 })(val); },
    contact_method: v.string({ required: false, max: 30 }),
    intent: v.oneOf(['consultation', 'quote'], { required: false }),
    demo: v.oneOf(demos.map((d) => d.slug), { required: false }),
    source_page: v.string({ required: false, max: 300 }),
    form: v.string({ required: false, max: 80 }),
    attachment_key: v.string({ required: false, max: 300, pattern: /^enquiries\/[\w\-./]+$/ }),
    idempotency_key: v.string({ required: false, max: 80 }),
    event_id: v.string({ required: false, max: 80 }),
  }, b);

  // Budget is required: the client's own figure in KES or USD, stored as e.g. "KES 250,000".
  const BUDGET_MIN = { KES: 1000, USD: 10 };
  if (data.budget_amount < BUDGET_MIN[data.budget_currency]) {
    throw new ValidationError({ budget_amount: `Please enter at least ${data.budget_currency} ${BUDGET_MIN[data.budget_currency].toLocaleString('en-US')}.` });
  }
  data.budget = `${data.budget_currency} ${data.budget_amount.toLocaleString('en-US')}`;

  // Spam signals: honeypot filled, or submitted faster than a human could type.
  const honeypot = typeof b.company_website === 'string' && b.company_website.trim() !== '';
  const tooFast = Number(b.elapsed_ms) > 0 && Number(b.elapsed_ms) < 2500;
  const isSpam = honeypot || tooFast;

  // Idempotency: the same form submission (double-click, retry) returns the original reference.
  if (data.idempotency_key) {
    const dup = await db.one('SELECT reference FROM leads WHERE idempotency_key = $1', [data.idempotency_key]);
    if (dup) return res.json({ reference: dup.reference, duplicate: true });
  }
  // Duplicate protection: same email + service within 10 minutes.
  const recent = await db.one('SELECT reference FROM leads WHERE email = $1 AND service = $2 AND created_at > $3 ORDER BY created_at DESC LIMIT 1',
    [data.email, data.service, new Date(Date.now() - 10 * 60_000).toISOString()]);
  if (recent) return res.json({ reference: recent.reference, duplicate: true });

  const first = v.json()(b.attribution?.first_touch);
  const last = v.json()(b.attribution?.last_touch);
  const lt = touchFields(last || first);
  const ft = touchFields(first);
  const consent = v.json({ maxBytes: 300 })(b.consent);
  const clickIds = consent?.marketing ? v.json({ maxBytes: 3000 })(b.click_ids) : null;

  const lead = {
    id: uuid(), reference: makeReference(), ...data, intent: data.intent || 'consultation',
    status: isSpam ? 'spam' : 'new', utm_source: lt.source, utm_medium: lt.medium, utm_campaign: lt.campaign, utm_content: lt.content, utm_term: lt.term,
  };
  const ts = now();
  await db.query(
    `INSERT INTO leads (id, reference, name, email, phone, country, service, description, budget, contact_method, intent, demo, status, source_page, form,
      attachment_key, utm_source, utm_medium, utm_campaign, utm_content, utm_term, first_source, first_medium, first_campaign, first_touch, last_touch, click_ids,
      consent, event_id, ip_hash, user_agent, idempotency_key, is_spam, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$34)`,
    [lead.id, lead.reference, data.name, data.email, data.phone, data.country, data.service, data.description, data.budget || null, data.contact_method || null,
      lead.intent, data.demo || null, lead.status, data.source_page || null, data.form || null, data.attachment_key || null,
      lt.source, lt.medium, lt.campaign, lt.content, lt.term, ft.source, ft.medium, ft.campaign,
      first ? JSON.stringify(first) : null, last ? JSON.stringify(last) : null, clickIds ? JSON.stringify(clickIds) : null,
      consent ? JSON.stringify(consent) : null, data.event_id || null, hashIp(req.ip), String(req.headers['user-agent'] || '').slice(0, 300),
      data.idempotency_key || null, isSpam ? 1 : 0, ts],
  );

  res.status(201).json({ reference: lead.reference });

  if (isSpam) return; // pretend success to bots; never notify or track
  // Post-response work: admin notification + conversion event (failures never affect the visitor).
  setImmediate(async () => {
    try { await notifyNewLead(lead); } catch (e) { console.error('[leads] notify failed', e.message); }
    try {
      const name = lead.intent === 'quote' ? 'quote_requested' : 'lead_submit';
      const eventId = data.event_id || uuid();
      const forwarded = await forwardEvent({
        name, eventId, url: `${config.siteUrl}${data.source_page || '/contact'}`, ip: req.ip, userAgent: req.headers['user-agent'],
        consent, clickIds, user: { email: data.email, phone: data.phone, country: data.country, externalId: lead.id },
        custom: { content_name: data.service, content_category: 'enquiry' },
      });
      await db.query('INSERT INTO events (id, event_id, name, source, page_path, params, attribution, consent, forwarded, lead_id, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',
        [uuid(), eventId, name, 'server', data.source_page || null, JSON.stringify({ service: data.service, form: data.form, country: data.country }), last ? JSON.stringify(last) : null, consent ? JSON.stringify(consent) : null, JSON.stringify(forwarded), lead.id, now()]);
    } catch (e) { console.error('[leads] event forwarding failed', e.message); }
  });
});

// ------------------------------------------------------------------ Browser events (first-party log + server-side forwarding)
router.post('/events', rateLimit({ name: 'events', windowMs: 60_000, max: 120 }), async (req, res) => {
  const b = req.body || {};
  if (!EVENT_NAMES.includes(b.name) || ['lead_submit', 'quote_requested', 'qualified_lead', 'consultation_booked'].includes(b.name)) return res.status(204).end();
  const eventId = typeof b.event_id === 'string' ? b.event_id.slice(0, 80) : uuid();
  const consent = v.json({ maxBytes: 300 })(b.consent);
  const params = v.json({ maxBytes: 1500 })(b.params) || {};
  const pagePath = typeof b.page_path === 'string' ? b.page_path.slice(0, 300) : null;
  res.status(204).end();
  setImmediate(async () => {
    try {
      const forwarded = await forwardEvent({
        name: b.name, eventId, url: typeof b.page_location === 'string' ? b.page_location.slice(0, 500) : undefined, ip: req.ip, userAgent: req.headers['user-agent'],
        consent, clickIds: consent?.marketing ? v.json({ maxBytes: 3000 })(b.click_ids) : null,
        custom: { content_name: params.service || params.demo || params.label || b.name },
      });
      await db.query('INSERT INTO events (id, event_id, name, source, page_path, params, attribution, consent, forwarded, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
        [uuid(), eventId, b.name, 'browser', pagePath, JSON.stringify(params), b.attribution ? JSON.stringify(v.json({ maxBytes: 3000 })(b.attribution)) : null, consent ? JSON.stringify(consent) : null, JSON.stringify(forwarded), now()]);
    } catch (e) { console.error('[events] failed', e.message); }
  });
});

// ------------------------------------------------------------------ Uploads (DigitalOcean Spaces, private bucket)
router.post('/uploads/presign', rateLimit({ name: 'upload', windowMs: 10 * 60_000, max: 10 }), (req, res) => {
  if (!spacesEnabled()) return res.status(501).json({ error: 'Uploads are not configured' });
  const { filename = '', contentType = '', size = 0 } = req.body || {};
  const ext = String(filename).split('.').pop().toLowerCase();
  if (!ALLOWED_UPLOADS[ext] || ALLOWED_UPLOADS[ext] !== contentType) return res.status(400).json({ error: 'Only PDF, Word, PNG or JPG files are allowed.' });
  if (!Number.isInteger(size) || size <= 0 || size > MAX_UPLOAD_BYTES) return res.status(400).json({ error: 'Files must be smaller than 10 MB.' });
  const safe = String(filename).toLowerCase().replace(/[^a-z0-9.\-_]+/g, '-').slice(-80);
  const d = new Date();
  const key = `enquiries/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${uuid()}-${safe}`;
  res.json({ key, url: presignPut(key, { contentLength: size, expires: 300 }) });
});

// ------------------------------------------------------------------ Payments (demo STK simulation + provider callbacks)
router.post('/payments/stk', rateLimit({ name: 'stk', windowMs: 10 * 60_000, max: 12, message: 'Too many payment attempts. Please wait a few minutes.' }), async (req, res) => {
  const b = req.body || {};
  // Public endpoint is DEMO-ONLY. Live payment requests are created server-side (see /api/admin/payments/request),
  // never with an amount chosen by an anonymous browser.
  if (b.context !== 'demo') return res.status(400).json({ error: 'Only demo payments can be initiated from the browser.' });
  const data = validate({
    amount: v.int({ min: 1, max: 250000 }),
    reference: v.string({ max: 40, pattern: /^[\w\-]+$/ }),
    description: v.string({ required: false, max: 60 }),
    phone: v.string({ max: 20 }),
  }, { ...b, amount: Math.round(Number(b.amount)) });
  const msisdn = normalizeMsisdn(data.phone);
  if (!isKenyanMobile(msisdn)) return res.status(400).json({ error: 'Enter a valid Safaricom number', details: { phone: 'Use a Kenyan mobile number such as 0712 345 678.' } });
  const r = await initiatePayment({ context: 'demo', provider: 'simulated', amount: data.amount, phone: msisdn, reference: data.reference, description: data.description });
  res.status(201).json(r);
});

// Demo card checkout: the browser sends only a test *scenario* — never card numbers. A real gateway (Paystack,
// Pesapal, Flutterwave, Stripe…) tokenises the card in the browser in the same way.
router.post('/payments/card', rateLimit({ name: 'card', windowMs: 10 * 60_000, max: 20, message: 'Too many payment attempts. Please wait a few minutes.' }), async (req, res) => {
  const b = req.body || {};
  if (b.context !== 'demo') return res.status(400).json({ error: 'Only demo payments can be initiated from the browser.' });
  const data = validate({
    amount: v.int({ min: 50, max: 50_000_000 }),
    currency: v.oneOf(['USD', 'KES', 'GBP', 'EUR', 'CAD']),
    reference: v.string({ max: 40, pattern: /^[\w\-]+$/ }),
    description: v.string({ required: false, max: 60 }),
    scenario: v.oneOf(['success', 'declined', 'insufficient']),
  }, { ...b, amount: Math.round(Number(b.amount)) });
  const r = await initiatePayment({ context: 'demo', provider: 'simulated_card', ...data });
  res.status(201).json(r);
});

router.get('/payments/:id', rateLimit({ name: 'paystatus', windowMs: 60_000, max: 120 }), async (req, res) => {
  const p = await db.one('SELECT * FROM payments WHERE id = $1', [String(req.params.id).slice(0, 64)]);
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.setHeader('Cache-Control', 'no-store');
  res.json(publicView(p));
});

// Provider callbacks. The secret path segment authenticates the caller (Daraja does not sign callbacks);
// the payload is then matched to a pending transaction and independently verified in handleCallback().
router.post('/payments/callback/:provider/:secret', async (req, res) => {
  const expected = config.payments.callbackSecret || 'dev-callback-secret';
  if (!safeEqual(req.params.secret, expected)) return res.status(404).json({ error: 'Not found' });
  try {
    const result = await handleCallback(req.params.provider, req.body);
    console.info(`[payments] callback ${req.params.provider}: ${result}`);
  } catch (e) {
    console.error('[payments] callback error', e.message);
  }
  // Always acknowledge so providers don't retry endlessly; problems are visible in the admin dashboard.
  res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
});
