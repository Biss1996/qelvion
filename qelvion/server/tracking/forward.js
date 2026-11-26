// Server-side conversion forwarding: Meta Conversions API, TikTok Events API, GA4 Measurement Protocol.
// • Runs only for platforms that are configured AND only when the visitor gave marketing (ads) / analytics consent.
// • Uses the same event_id as the browser pixel so platforms deduplicate browser + server events.
// • Personal identifiers are SHA-256 hashed after normalisation; free-text fields are never sent.
// • Set TRACKING_DRY_RUN=true to build and log payloads without sending (for verification before launch).
import { config } from '../config.js';
import { sha256 } from '../lib/security.js';
import { normalizeMsisdn } from '../lib/validate.js';

const T = config.tracking;

export const META_MAP = { page_view: 'PageView', service_view: 'ViewContent', demo_view: 'ViewContent', whatsapp_click: 'Contact', lead_submit: 'Lead', quote_requested: 'Lead', qualified_lead: 'QualifiedLead', consultation_booked: 'Schedule', demo_cta_click: 'DemoCTAClick', contact_form_start: 'ContactFormStart', demo_interaction: 'DemoInteraction' };
export const TIKTOK_MAP = { service_view: 'ViewContent', demo_view: 'ViewContent', whatsapp_click: 'Contact', lead_submit: 'SubmitForm', quote_requested: 'SubmitForm', consultation_booked: 'Schedule', qualified_lead: 'QualifiedLead', demo_cta_click: 'ClickButton' };
// Browser-only engagement events are not forwarded to TikTok/Meta server-side unless mapped above.
const SERVER_WORTHY = new Set(['lead_submit', 'quote_requested', 'qualified_lead', 'consultation_booked', 'whatsapp_click', 'demo_view', 'service_view', 'demo_cta_click']);

export const trackingStatus = () => ({
  meta: !!(T.metaPixelId && T.metaAccessToken),
  tiktok: !!(T.tiktokPixelId && T.tiktokAccessToken),
  ga4: !!(T.ga4Id && T.ga4ApiSecret),
  dryRun: T.dryRun,
});

const hashEmail = (e) => (e ? sha256(String(e).trim().toLowerCase()) : undefined);
const hashPhone = (p, country) => {
  if (!p) return undefined;
  const d = normalizeMsisdn(p, country === 'KE' || !country ? '254' : '');
  return d.length >= 8 ? sha256(d) : undefined;
};

async function send(url, body, headers = {}) {
  if (T.dryRun) return { status: 'dry_run', body };
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(6000) });
    const text = await r.text();
    return r.ok ? { status: 'sent', code: r.status } : { status: 'error', code: r.status, error: text.slice(0, 300) };
  } catch (e) { return { status: 'error', error: e.message }; }
}

/**
 * @param {object} ev { name, eventId, eventTime, url, ip, userAgent, consent, clickIds, user: {email, phone, country, externalId}, custom }
 * @returns {Promise<object>} per-platform result, stored in events.forwarded
 */
export async function forwardEvent(ev) {
  const out = {};
  const marketing = !!ev.consent?.marketing;
  const analytics = !!ev.consent?.analytics;
  const time = Math.floor((ev.eventTime || Date.now()) / 1000);
  const st = trackingStatus();

  if (!SERVER_WORTHY.has(ev.name)) return { skipped: 'browser_only_event' };

  // ---- Meta Conversions API
  if (!st.meta) out.meta = 'not_configured';
  else if (!marketing) out.meta = 'no_consent';
  else if (!META_MAP[ev.name]) out.meta = 'unmapped';
  else {
    const user_data = {
      client_ip_address: ev.ip || undefined,
      client_user_agent: ev.userAgent || undefined,
      fbc: ev.clickIds?.fbc || undefined,
      fbp: ev.clickIds?.fbp || undefined,
      em: ev.user?.email ? [hashEmail(ev.user.email)] : undefined,
      ph: ev.user?.phone ? [hashPhone(ev.user.phone, ev.user.country)] : undefined,
      country: ev.user?.country && ev.user.country.length === 2 ? [sha256(ev.user.country.toLowerCase())] : undefined,
      external_id: ev.user?.externalId ? [sha256(ev.user.externalId)] : undefined,
    };
    const body = {
      data: [{ event_name: META_MAP[ev.name], event_time: time, event_id: ev.eventId, action_source: ev.actionSource || 'website', event_source_url: ev.url || undefined, user_data, custom_data: ev.custom || {} }],
      ...(T.metaTestCode ? { test_event_code: T.metaTestCode } : {}),
    };
    out.meta = await send(`https://graph.facebook.com/${T.metaApiVersion}/${T.metaPixelId}/events?access_token=${encodeURIComponent(T.metaAccessToken)}`, body);
    if (out.meta.body) out.meta.body = redact(out.meta.body);
  }

  // ---- TikTok Events API
  if (!st.tiktok) out.tiktok = 'not_configured';
  else if (!marketing) out.tiktok = 'no_consent';
  else if (!TIKTOK_MAP[ev.name]) out.tiktok = 'unmapped';
  else {
    const body = {
      event_source: 'web',
      event_source_id: T.tiktokPixelId,
      ...(T.tiktokTestCode ? { test_event_code: T.tiktokTestCode } : {}),
      data: [{
        event: TIKTOK_MAP[ev.name], event_time: time, event_id: ev.eventId,
        user: { email: hashEmail(ev.user?.email), phone: hashPhone(ev.user?.phone, ev.user?.country), ttclid: ev.clickIds?.ttclid || undefined, ttp: ev.clickIds?.ttp || undefined, ip: ev.ip, user_agent: ev.userAgent },
        page: { url: ev.url },
        properties: { content_type: 'product', content_id: ev.custom?.content_name || ev.name, description: ev.custom?.content_name },
      }],
    };
    out.tiktok = await send('https://business-api.tiktok.com/open_api/v1.3/event/track/', body, { 'Access-Token': T.tiktokAccessToken });
    if (out.tiktok.body) out.tiktok.body = redact(out.tiktok.body);
  }

  // ---- GA4 Measurement Protocol (server lifecycle events only; browser events go via gtag)
  if (!st.ga4) out.ga4 = 'not_configured';
  else if (!analytics) out.ga4 = 'no_consent';
  else if (!['qualified_lead', 'consultation_booked'].includes(ev.name)) out.ga4 = 'browser_handles';
  else if (!ev.clickIds?.ga_cid) out.ga4 = 'no_client_id';
  else {
    const body = { client_id: ev.clickIds.ga_cid, events: [{ name: ev.name, params: { ...(ev.custom || {}), event_id: ev.eventId } }] };
    out.ga4 = await send(`https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(T.ga4Id)}&api_secret=${encodeURIComponent(T.ga4ApiSecret)}`, body);
  }
  return out;
}

function redact(body) {
  // keep dry-run logs useful without storing raw IPs
  const s = JSON.parse(JSON.stringify(body));
  for (const d of s.data || []) {
    if (d.user_data?.client_ip_address) d.user_data.client_ip_address = '[redacted]';
    if (d.user?.ip) d.user.ip = '[redacted]';
  }
  return s;
}
