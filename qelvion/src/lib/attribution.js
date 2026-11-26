// Campaign attribution: first-touch and last-touch (last non-direct) with UTM + click IDs.
// Stored first-party in localStorage; attached to enquiries so leads can be traced to campaigns.

const FIRST = 'q_attr_first';
const LAST = 'q_attr_last';
const TTL_DAYS = 90;
const CLICK_IDS = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid', 'msclkid'];
const UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const SEARCH = /(google|bing|yahoo|duckduckgo|baidu|yandex|ecosia)\./i;
const SOCIAL = /(facebook|instagram|tiktok|linkedin|t\.co|twitter|x\.com|youtube|whatsapp|pinterest|reddit)/i;

const read = (k) => {
  try {
    const v = JSON.parse(localStorage.getItem(k) || 'null');
    if (v && Date.now() - v.ts > TTL_DAYS * 864e5) return null;
    return v;
  } catch { return null; }
};
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

function inferFromClickIds(p) {
  if (p.gclid || p.gbraid || p.wbraid) return { source: 'google', medium: 'cpc' };
  if (p.fbclid) return { source: 'facebook', medium: 'paid_social' };
  if (p.ttclid) return { source: 'tiktok', medium: 'paid_social' };
  if (p.msclkid) return { source: 'bing', medium: 'cpc' };
  return null;
}

/** Build a touch from the current URL + referrer. Returns null for direct/internal visits. */
export function currentTouch(loc = window.location, referrer = document.referrer) {
  const q = new URLSearchParams(loc.search);
  const t = { ts: Date.now(), landing_page: loc.pathname + loc.search, referrer: '' };
  let hasCampaign = false;
  for (const k of UTMS) if (q.get(k)) { t[k] = q.get(k).slice(0, 200); hasCampaign = true; }
  for (const k of CLICK_IDS) if (q.get(k)) { t[k] = q.get(k).slice(0, 500); hasCampaign = true; }
  let refHost = '';
  try { refHost = referrer ? new URL(referrer).hostname : ''; } catch { /* ignore */ }
  const internal = refHost && refHost === loc.hostname;
  if (refHost && !internal) t.referrer = referrer.slice(0, 500);
  if (!t.utm_source) {
    const inferred = inferFromClickIds(t);
    if (inferred) { t.utm_source = inferred.source; t.utm_medium = inferred.medium; }
    else if (refHost && !internal) {
      t.utm_source = refHost.replace(/^www\./, '');
      t.utm_medium = SEARCH.test(refHost) ? 'organic' : SOCIAL.test(refHost) ? 'social' : 'referral';
      hasCampaign = true;
    }
  }
  return hasCampaign ? t : null;
}

export function captureAttribution() {
  const touch = currentTouch();
  if (!read(FIRST)) write(FIRST, touch || { ts: Date.now(), utm_source: '(direct)', utm_medium: '(none)', landing_page: location.pathname });
  if (touch) write(LAST, touch);
  // Store fbc in Meta's documented format so server-side events can carry it (sent only with consent).
  if (touch?.fbclid) write('q_fbc', { ts: Date.now(), v: `fb.1.${Date.now()}.${touch.fbclid}` });
  if (touch?.ttclid) write('q_ttclid', { ts: Date.now(), v: touch.ttclid });
}

export function getAttribution() {
  const first = read(FIRST);
  const last = read(LAST) || first;
  return { first_touch: first, last_touch: last };
}

export function getClickIds() {
  const last = read(LAST) || {};
  const fbc = read('q_fbc')?.v || cookie('_fbc') || '';
  return {
    gclid: last.gclid || '', gbraid: last.gbraid || '', wbraid: last.wbraid || '',
    fbclid: last.fbclid || '', ttclid: read('q_ttclid')?.v || last.ttclid || '',
    fbc, fbp: cookie('_fbp') || '', ttp: cookie('_ttp') || '',
    // GA4 client id from the _ga cookie ("GA1.1.123.456" → "123.456"), used for server-side lifecycle events.
    ga_cid: (cookie('_ga').split('.').slice(-2).join('.')) || '',
  };
}

export function cookie(name) {
  const m = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : '';
}
