// Unified, consent-aware event tracking.
// One call — track('lead_submit', {...}) — fans out to:
//   • dataLayer (GTM) and gtag (GA4 / Google Ads)
//   • Meta Pixel (browser)       + Meta Conversions API (server, same event_id → deduplicated)
//   • TikTok Pixel (browser)     + TikTok Events API   (server, same event_id → deduplicated)
//   • Qelvion first-party event log (/api/events) for verification in the admin dashboard
// Pixels load only after the visitor grants consent. No passwords, payment data or form free-text is ever sent.
import { env } from './env.js';
import { getConsent, onConsent } from './consent.js';
import { getAttribution, getClickIds } from './attribution.js';

export const EVENTS = [
  'page_view', 'service_view', 'demo_view', 'demo_interaction', 'demo_cta_click', 'whatsapp_click',
  'contact_form_start', 'lead_submit', 'qualified_lead', 'consultation_booked', 'quote_requested',
];

// Platform standard-event mapping (custom events where no standard exists).
const META = { page_view: 'PageView', service_view: 'ViewContent', demo_view: 'ViewContent', whatsapp_click: 'Contact', lead_submit: 'Lead', quote_requested: 'Lead' };
const META_CUSTOM = { demo_interaction: 'DemoInteraction', demo_cta_click: 'DemoCTAClick', contact_form_start: 'ContactFormStart' };
const TIKTOK = { service_view: 'ViewContent', demo_view: 'ViewContent', demo_cta_click: 'ClickButton', whatsapp_click: 'Contact', lead_submit: 'SubmitForm', quote_requested: 'SubmitForm' };
// lead_submit is forwarded server-side by POST /api/leads (with hashed identifiers), so we don't beacon it twice.
const SERVER_SIDE_ELSEWHERE = new Set(['lead_submit', 'quote_requested']);

const loaded = { gtag: false, gtm: false, meta: false, tiktok: false };
const sessionCounts = {};

export const uuid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  }));

const debugOn = () => { try { return localStorage.getItem('q_debug') === '1'; } catch { return false; } };

function loadScript(src) {
  const s = document.createElement('script');
  s.async = true; s.src = src;
  document.head.appendChild(s);
}

function initGoogle() {
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  // Google Consent Mode v2 — default denied until the visitor chooses.
  window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });
  if (env.gtmId && !loaded.gtm) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(env.gtmId)}`);
    loaded.gtm = true;
  }
  const primary = env.ga4Id || env.googleAdsId;
  if (primary && !loaded.gtag) {
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primary)}`);
    window.gtag('js', new Date());
    if (env.ga4Id) window.gtag('config', env.ga4Id, { send_page_view: false });
    if (env.googleAdsId) window.gtag('config', env.googleAdsId, { allow_enhanced_conversions: true });
    loaded.gtag = true;
  }
}

function initMeta() {
  if (!env.metaPixelId || loaded.meta) return;
  if (!window.fbq) {
    const n = (window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); });
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    loadScript('https://connect.facebook.net/en_US/fbevents.js');
  }
  window.fbq('init', env.metaPixelId);
  loaded.meta = true;
}

function initTikTok() {
  if (!env.tiktokPixelId || loaded.tiktok) return;
  const w = window; const t = 'ttq';
  w.TiktokAnalyticsObject = t;
  const ttq = (w[t] = w[t] || []);
  ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
  ttq.setAndDefer = (obj, m) => { obj[m] = function () { obj.push([m].concat(Array.prototype.slice.call(arguments, 0))); }; };
  for (const m of ttq.methods) ttq.setAndDefer(ttq, m);
  ttq.instance = (id) => { const e = ttq._i[id] || []; for (const m of ttq.methods) ttq.setAndDefer(e, m); return e; };
  ttq.load = (id, opts) => {
    const r = 'https://analytics.tiktok.com/i18n/pixel/events.js';
    ttq._i = ttq._i || {}; ttq._i[id] = []; ttq._i[id]._u = r;
    ttq._t = ttq._t || {}; ttq._t[id] = +new Date();
    ttq._o = ttq._o || {}; ttq._o[id] = opts || {};
    loadScript(`${r}?sdkid=${id}&lib=${t}`);
  };
  ttq.load(env.tiktokPixelId);
  loaded.tiktok = true;
}

function applyConsent(c) {
  if (!c) return;
  window.gtag?.('consent', 'update', {
    analytics_storage: c.analytics ? 'granted' : 'denied',
    ad_storage: c.marketing ? 'granted' : 'denied',
    ad_user_data: c.marketing ? 'granted' : 'denied',
    ad_personalization: c.marketing ? 'granted' : 'denied',
  });
  window.dataLayer?.push({ event: 'consent_update', consent_analytics: c.analytics, consent_marketing: c.marketing });
  if (c.marketing) { initMeta(); initTikTok(); }
}

export function initTracking() {
  initGoogle();
  applyConsent(getConsent());
  onConsent(applyConsent);
  try { if (new URLSearchParams(location.search).get('q_debug') === '1') localStorage.setItem('q_debug', '1'); } catch { /* ignore */ }
}

/**
 * Track an event across all configured platforms.
 * @returns {string} event_id (pass to the server for deduplication)
 */
export function track(name, params = {}, { eventId = uuid(), skipServer = false } = {}) {
  const c = getConsent() || {};
  const safe = sanitize(params);
  const page = { page_location: location.href.split('#')[0], page_path: location.pathname, page_title: document.title };

  // Throttle chatty demo interactions for ad platforms (first 5 per session per demo).
  const key = `${name}:${safe.demo || ''}`;
  sessionCounts[key] = (sessionCounts[key] || 0) + 1;
  const throttled = name === 'demo_interaction' && sessionCounts[key] > 5;

  window.dataLayer?.push({ event: name, event_id: eventId, ...safe });
  if (loaded.gtag && env.ga4Id) window.gtag('event', name, { ...safe, ...page, event_id: eventId, send_to: env.ga4Id });
  if (name === 'lead_submit' && loaded.gtag && env.googleAdsId && env.googleAdsLeadLabel) {
    window.gtag('event', 'conversion', { send_to: `${env.googleAdsId}/${env.googleAdsLeadLabel}`, transaction_id: eventId });
  }
  if (c.marketing && !throttled) {
    if (loaded.meta) {
      if (META[name]) window.fbq('track', META[name], metaParams(name, safe), { eventID: eventId });
      else if (META_CUSTOM[name]) window.fbq('trackCustom', META_CUSTOM[name], safe, { eventID: eventId });
    }
    if (loaded.tiktok) {
      if (name === 'page_view') window.ttq.page();
      else if (TIKTOK[name]) window.ttq.track(TIKTOK[name], { content_id: safe.service || safe.demo || name, content_type: 'product', description: safe.label || name }, { event_id: eventId });
    }
  }

  if (!skipServer && !SERVER_SIDE_ELSEWHERE.has(name) && !throttled) beacon({ event_id: eventId, name, params: safe, ...page });

  if (debugOn()) {
    const rec = { name, eventId, params: safe, consent: { analytics: !!c.analytics, marketing: !!c.marketing }, loaded: { ...loaded }, at: new Date().toLocaleTimeString() };
    (window.__qEvents = window.__qEvents || []).push(rec);
    window.dispatchEvent(new CustomEvent('q-track', { detail: rec }));
    console.info('[qelvion:track]', rec);
  }
  return eventId;
}

function metaParams(name, p) {
  const o = { content_name: p.service || p.demo || p.label || name, content_category: p.category || undefined };
  if (name === 'lead_submit') o.content_name = p.service || 'enquiry';
  return o;
}

// Allow-list of parameter keys that may leave the browser. Free text and personal data are dropped.
const ALLOWED = new Set(['service', 'demo', 'label', 'category', 'action', 'location', 'market', 'country', 'form', 'step', 'campaign_page', 'variant', 'value', 'currency', 'budget_band']);
function sanitize(p) {
  const out = {};
  for (const [k, v] of Object.entries(p || {})) {
    if (!ALLOWED.has(k) || v == null) continue;
    out[k] = typeof v === 'string' ? v.slice(0, 120) : v;
  }
  return out;
}

function beacon(payload) {
  const body = JSON.stringify({ ...payload, consent: getConsent(), ...getClickIdsIfConsented(), attribution: getAttribution().last_touch || null });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon('/api/events', new Blob([body], { type: 'application/json' }));
    else fetch('/api/events', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true });
  } catch { /* never break the page for analytics */ }
}

export function getClickIdsIfConsented() {
  const c = getConsent() || {};
  return c.marketing ? { click_ids: getClickIds() } : { click_ids: null };
}
