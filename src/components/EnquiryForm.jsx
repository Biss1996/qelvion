import { useEffect, useMemo, useRef, useState } from 'react';
import { LuArrowRight, LuLoaderCircle, LuLock, LuPaperclip } from 'react-icons/lu';
import { serviceOptions } from '../content/services.js';
import { countries, contactMethods } from '../content/site.js';
import { api } from '../lib/api.js';
import { track, uuid } from '../lib/tracking.js';
import { getAttribution, getClickIds } from '../lib/attribution.js';
import { getConsent } from '../lib/consent.js';
import { useNavigate, Link } from '../lib/router.jsx';

function guessCountry() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Africa/Nairobi') return 'KE';
    if (tz === 'Africa/Kampala') return 'UG';
    if (tz === 'Africa/Dar_es_Salaam') return 'TZ';
    if (tz === 'Africa/Kigali') return 'RW';
    if (tz === 'Europe/London') return 'GB';
    if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns)/.test(tz)) return 'CA';
    if (/^America\//.test(tz)) return 'US';
  } catch { /* ignore */ }
  return 'OTHER'; // unknown time zone → treat as international (USD), not Kenya
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Budget: the client types their own figure and picks KES or USD. Required.
export const BUDGET_CURRENCIES = ['KES', 'USD'];
export const BUDGET_MIN = { KES: 1000, USD: 10 };
const BUDGET_MAX = 1_000_000_000;
const digitsOnly = (s) => String(s).replace(/[^\d]/g, '').replace(/^0+(?=\d)/, '').slice(0, 10);
const withCommas = (s) => (s ? Number(s).toLocaleString('en-US') : '');
const defaultCurrency = (country) => (country === 'KE' ? 'KES' : 'USD');

export default function EnquiryForm({ service = '', demo = '', source = 'contact', submitLabel = 'Request a Free Consultation', compact = false, dark = false, intent = 'consultation' }) {
  const navigate = useNavigate();
  const [f, setF] = useState(() => ({
    name: '', email: '', phone: '', country: guessCountry(), service: service || '', description: '', budget_amount: '', budget_currency: '', contact_method: 'WhatsApp',
    company_website: '', // honeypot — real users never see or fill this
  }));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverError, setServerError] = useState('');
  const [uploadsEnabled, setUploadsEnabled] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const started = useRef(false);
  const t0 = useRef(Date.now());
  const idem = useRef(uuid());

  useEffect(() => { if (service) setF((x) => ({ ...x, service })); }, [service]);
  useEffect(() => { api('/api/public-config').then((c) => setUploadsEnabled(!!c?.uploads)).catch(() => {}); }, []);

  // Currency follows the chosen country until the visitor picks one themselves.
  const currency = f.budget_currency || defaultCurrency(f.country);

  const set = (k) => (e) => {
    const v = e.target.value;
    setF((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };
  const onFocus = () => {
    if (started.current) return;
    started.current = true;
    track('contact_form_start', { form: source, service: f.service || service || undefined });
  };

  const validate = () => {
    const e = {};
    if (f.name.trim().length < 2) e.name = 'Please enter your name.';
    if (!EMAIL.test(f.email.trim())) e.email = 'Please enter a valid email address.';
    if (f.phone.replace(/[^\d]/g, '').length < 7) e.phone = 'Please enter a phone or WhatsApp number.';
    if (!f.service) e.service = 'Please choose a service.';
    if (f.description.trim().length < 10) e.description = 'Tell us a little about your project (at least 10 characters).';
    const amt = Number(f.budget_amount);
    if (!f.budget_amount) e.budget_amount = 'Please enter your estimated budget.';
    else if (amt < BUDGET_MIN[currency]) e.budget_amount = `Please enter at least ${currency} ${BUDGET_MIN[currency].toLocaleString('en-US')}.`;
    else if (amt > BUDGET_MAX) e.budget_amount = 'That number looks too large — please check it.';
    return e;
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachment({ name: file.name, status: 'uploading' });
    try {
      const p = await api('/api/uploads/presign', { method: 'POST', body: { filename: file.name, contentType: file.type, size: file.size } });
      const put = await fetch(p.url, { method: 'PUT', body: file, headers: { 'content-type': file.type } });
      if (!put.ok) throw new Error('Upload failed');
      setAttachment({ name: file.name, key: p.key, status: 'done' });
    } catch (err) {
      setAttachment({ name: file.name, status: 'error', error: err.message });
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setServerError('');
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) {
      document.getElementById(`f-${Object.keys(v)[0]}-${source}`)?.focus();
      return;
    }
    setStatus('sending');
    const eventId = uuid();
    const consent = getConsent();
    try {
      const res = await api('/api/leads', {
        method: 'POST',
        body: {
          ...f,
          budget_amount: Number(f.budget_amount),
          budget_currency: currency,
          intent, demo: demo || undefined,
          attachment_key: attachment?.key,
          source_page: location.pathname + location.search,
          form: source,
          elapsed_ms: Date.now() - t0.current,
          idempotency_key: idem.current,
          event_id: eventId,
          consent,
          attribution: getAttribution(),
          click_ids: consent?.marketing ? getClickIds() : null,
        },
      });
      track(intent === 'quote' ? 'quote_requested' : 'lead_submit', { service: f.service, form: source, country: f.country, demo: demo || undefined }, { eventId, skipServer: true });
      setStatus('done');
      navigate(`/thank-you?ref=${encodeURIComponent(res.reference)}&service=${encodeURIComponent(f.service)}`);
    } catch (err) {
      setStatus('idle');
      if (err.details) setErrors(err.details);
      setServerError(err.status === 429 ? 'Too many attempts — please wait a minute and try again, or contact us on WhatsApp.' : err.message || 'Something went wrong. Please try again.');
    }
  };

  const tone = dark
    ? { label: 'mb-1.5 block text-sm font-medium text-white/80', field: 'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/35 focus:border-cyan focus:ring-4 focus:ring-cyan/15 focus:outline-none [&>option]:text-ink', note: 'text-white/60' }
    : { label: 'label', field: 'field', note: 'text-slate-500' };

  const Field = useMemo(() => function Field({ id, label, error, children, className = '' }) {
    return (
      <div className={className}>
        <label htmlFor={`f-${id}-${source}`} className={tone.label}>{label}</label>
        {children}
        {error && <p className="mt-1.5 text-sm text-red-500" role="alert">{error}</p>}
      </div>
    );
  }, [dark, source]); // eslint-disable-line

  const fid = (k) => `f-${k}-${source}`;

  return (
    <form onSubmit={submit} onFocus={onFocus} noValidate className="grid gap-4 sm:grid-cols-2" aria-label="Project enquiry form">
      <Field id="name" label="Full name" error={errors.name}>
        <input id={fid('name')} className={tone.field} value={f.name} onChange={set('name')} autoComplete="name" placeholder="Jane Wanjiku" aria-invalid={!!errors.name} />
      </Field>
      <Field id="email" label="Business email" error={errors.email}>
        <input id={fid('email')} type="email" inputMode="email" className={tone.field} value={f.email} onChange={set('email')} autoComplete="email" placeholder="jane@company.com" aria-invalid={!!errors.email} />
      </Field>
      <Field id="phone" label="Phone or WhatsApp" error={errors.phone}>
        <input id={fid('phone')} type="tel" inputMode="tel" className={tone.field} value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder={f.country === 'KE' ? '0712 345 678' : '+1 555 123 4567'} aria-invalid={!!errors.phone} />
      </Field>
      <Field id="country" label="Country">
        <select id={fid('country')} className={tone.field} value={f.country} onChange={set('country')} autoComplete="country">
          {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
      </Field>
      <Field id="service" label="Service you need" error={errors.service} className="sm:col-span-2">
        <select id={fid('service')} className={tone.field} value={f.service} onChange={set('service')} aria-invalid={!!errors.service}>
          <option value="">Choose a service…</option>
          {serviceOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <Field id="description" label="Project description" error={errors.description} className="sm:col-span-2">
        <textarea id={fid('description')} rows={compact ? 3 : 4} className={tone.field} value={f.description} onChange={set('description')} placeholder="What do you want to build or improve? Who is it for? Any deadline?" aria-invalid={!!errors.description} maxLength={4000} />
      </Field>
      <Field id="budget_amount" label="Estimated budget" error={errors.budget_amount}>
        <div className="flex gap-2">
          <select
            aria-label="Budget currency" className={`${tone.field} !w-[92px] shrink-0 !px-3`} value={currency}
            onChange={(e) => { setF((x) => ({ ...x, budget_currency: e.target.value })); if (errors.budget_amount) setErrors((er) => ({ ...er, budget_amount: undefined })); }}
            data-testid="budget-currency"
          >
            {BUDGET_CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input
            id={fid('budget_amount')} inputMode="numeric" autoComplete="off" className={`${tone.field} min-w-0`}
            placeholder={currency === 'KES' ? 'e.g. 250,000' : 'e.g. 5,000'}
            value={withCommas(f.budget_amount)}
            onChange={(e) => { const d = digitsOnly(e.target.value); setF((x) => ({ ...x, budget_amount: d })); if (errors.budget_amount) setErrors((er) => ({ ...er, budget_amount: undefined })); }}
            aria-invalid={!!errors.budget_amount} aria-required="true"
          />
        </div>
      </Field>
      <Field id="contact_method" label="Preferred contact method">
        <select id={fid('contact_method')} className={tone.field} value={f.contact_method} onChange={set('contact_method')}>
          {contactMethods.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </Field>

      {uploadsEnabled && !compact && (
        <div className="sm:col-span-2">
          <label className={`${tone.label} flex cursor-pointer items-center gap-2`}>
            <LuPaperclip /> Attach a brief or document (optional, PDF/DOCX/PNG/JPG, max 10 MB)
            <input type="file" className="sr-only" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={onFile} />
          </label>
          {attachment && <p className={`text-sm ${tone.note}`}>{attachment.name} — {attachment.status === 'done' ? 'uploaded' : attachment.status === 'error' ? `failed (${attachment.error})` : 'uploading…'}</p>}
        </div>
      )}

      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Company website<input tabIndex={-1} autoComplete="off" value={f.company_website} onChange={set('company_website')} /></label>
      </div>

      {serverError && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500 sm:col-span-2" role="alert">{serverError}</p>}

      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full !py-4 text-base" disabled={status === 'sending'}>
          {status === 'sending' ? <><LuLoaderCircle className="animate-spin" /> Sending…</> : <>{submitLabel} <LuArrowRight /></>}
        </button>
        <p className={`mt-3 flex items-start gap-2 text-xs leading-relaxed ${tone.note}`}>
          <LuLock className="mt-0.5 shrink-0" />
          <span>We aim to reply within one business day. Your details are used only to respond to your enquiry — see our <Link to="/privacy" className="underline underline-offset-2">privacy policy</Link>.</span>
        </p>
      </div>
    </form>
  );
}
