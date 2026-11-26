// Local vs international mode for the demos.
//   KE   → KES, M-Pesa first, Kenyan delivery & phone formats
//   INTL → USD, card checkout first, worldwide shipping
// Demo data is stored once in a KES base; prices are converted for display at a fixed DEMO rate.
// Real projects use proper per-market price lists — the conversion here is only for illustration.

export const DEMO_RATE = 129; // KES per USD (illustrative, not a live exchange rate)

export function detectRegion() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (/^Africa\/(Nairobi|Kampala|Dar_es_Salaam|Kigali)/.test(tz) || /-KE$/i.test(navigator.language || '')) return 'KE';
  } catch { /* ignore */ }
  return 'INTL';
}

const usdFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usdWhole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/** Build money helpers for a region. All "kes" arguments are base amounts in KES. */
export function makeMoney(region) {
  const intl = region === 'INTL';
  const currency = intl ? 'USD' : 'KES';
  /** Display value (number) of a KES base amount. retail → .99 price points. */
  const unit = (kes, { retail = false } = {}) => {
    if (!intl) return Math.round(kes);
    const v = kes / DEMO_RATE;
    if (retail) return Math.max(1, Math.round(v)) - 0.01;
    return v >= 100 ? Math.round(v) : Math.round(v * 100) / 100;
  };
  /** Format a display value in the current currency. */
  const f = (val) => (intl ? (Number.isInteger(val) && Math.abs(val) >= 100 ? usdWhole.format(val) : usdFmt.format(val)) : 'KES ' + Math.round(val).toLocaleString('en-KE'));
  return {
    region, intl, currency,
    unit, f,
    /** Shorthand: format a KES base amount in the current currency. */
    k: (kes, o) => f(unit(kes, o)),
    /** Format an amount stored with its own currency (e.g. a past invoice). */
    fc: (amount, cur) => (cur === 'USD' ? usdFmt.format(amount) : 'KES ' + Math.round(amount).toLocaleString('en-KE')),
    /** Amount to send to the payment API: whole shillings for KES, cents for USD. */
    minor: (val) => (intl ? Math.round(val * 100) : Math.round(val)),
    /** Primary digital payment method in this market. */
    digital: intl ? 'Card' : 'M-Pesa',
    flag: intl ? '🌍' : '🇰🇪',
    label: intl ? 'International · USD' : 'Kenya · KES',
    phoneHint: intl ? '+1 555 0100' : '0712 345 678',
  };
}
