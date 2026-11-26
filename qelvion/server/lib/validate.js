// Tiny schema validator (keeps the server dependency-free and auditable).
// Each rule returns a cleaned value or throws a message string.

export class ValidationError extends Error {
  constructor(details) { super('Please check the highlighted fields.'); this.status = 400; this.details = details; }
}

const clean = (s) => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();

export const v = {
  string: ({ min = 0, max = 500, required = true, pattern, msg } = {}) => (val) => {
    const s = clean(val);
    if (!s && !required) return '';
    if (s.length < Math.max(min, required ? 1 : 0)) throw msg || (min > 1 ? `Must be at least ${min} characters.` : 'This field is required.');
    if (s.length > max) throw `Must be at most ${max} characters.`;
    if (pattern && !pattern.test(s)) throw msg || 'Invalid format.';
    return s;
  },
  email: ({ required = true } = {}) => (val) => {
    const s = clean(val).toLowerCase();
    if (!s && !required) return '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) || s.length > 254) throw 'Please enter a valid email address.';
    return s;
  },
  phone: ({ required = true } = {}) => (val) => {
    const s = clean(val);
    if (!s && !required) return '';
    const digits = s.replace(/[^\d]/g, '');
    if (digits.length < 7 || digits.length > 15 || /[^\d\s+()-]/.test(s)) throw 'Please enter a valid phone number.';
    return s;
  },
  oneOf: (list, { required = true, msg } = {}) => (val) => {
    const s = clean(val);
    if (!s && !required) return '';
    if (!list.includes(s)) throw msg || 'Please choose a valid option.';
    return s;
  },
  int: ({ min = -Infinity, max = Infinity, required = true } = {}) => (val) => {
    if ((val === undefined || val === null || val === '') && !required) return null;
    const n = Number(val);
    if (!Number.isFinite(n) || !Number.isInteger(n) || n < min || n > max) throw `Must be a whole number between ${min} and ${max}.`;
    return n;
  },
  json: ({ maxBytes = 4000 } = {}) => (val) => {
    if (val === undefined || val === null) return null;
    if (typeof val !== 'object') return null;
    const s = JSON.stringify(val);
    if (s.length > maxBytes) return null;
    return val;
  },
  optional: (rule) => (val) => (val === undefined || val === null || val === '' ? null : rule(val)),
};

export function validate(schema, input = {}) {
  const out = {}; const errors = {};
  for (const [k, rule] of Object.entries(schema)) {
    try { out[k] = rule(input[k]); } catch (msg) { errors[k] = typeof msg === 'string' ? msg : 'Invalid value.'; }
  }
  if (Object.keys(errors).length) throw new ValidationError(errors);
  return out;
}

/** Normalise a Kenyan/international phone number to E.164 digits (no "+"), e.g. 0712345678 → 254712345678 */
export function normalizeMsisdn(input, defaultCountry = '254') {
  let d = String(input || '').replace(/[^\d]/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0') && d.length === 10) d = defaultCountry + d.slice(1);
  if ((d.startsWith('7') || d.startsWith('1')) && d.length === 9) d = defaultCountry + d;
  return d;
}

export const isKenyanMobile = (msisdn) => /^254(7\d{8}|1\d{8})$/.test(msisdn);
export const maskPhone = (msisdn) => (msisdn ? msisdn.slice(0, 6) + '***' + msisdn.slice(-3) : '');
