// Consent state: necessary (always), analytics, marketing. Stored first-party.
const KEY = 'q_consent_v1';
const listeners = new Set();

export function getConsent() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}

export function setConsent({ analytics, marketing }) {
  const c = { necessary: true, analytics: !!analytics, marketing: !!marketing, ts: Date.now(), v: 1 };
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* ignore */ }
  listeners.forEach((fn) => fn(c));
  return c;
}

export function onConsent(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function hasConsent(kind) {
  const c = getConsent();
  return !!(c && c[kind]);
}
