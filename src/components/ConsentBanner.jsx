import { useEffect, useState } from 'react';
import { getConsent, setConsent } from '../lib/consent.js';
import { Link } from '../lib/router.jsx';

export default function ConsentBanner() {
  const [open, setOpen] = useState(() => !getConsent());
  const [custom, setCustom] = useState(false);
  const [prefs, setPrefs] = useState(() => ({ analytics: getConsent()?.analytics ?? false, marketing: getConsent()?.marketing ?? false }));

  useEffect(() => {
    const fn = () => { setPrefs({ analytics: getConsent()?.analytics ?? false, marketing: getConsent()?.marketing ?? false }); setCustom(true); setOpen(true); };
    window.addEventListener('q-open-consent', fn);
    return () => window.removeEventListener('q-open-consent', fn);
  }, []);

  if (!open) return null;
  const save = (p) => { setConsent(p); setOpen(false); };

  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie preferences" className="fixed inset-x-3 bottom-3 z-[60] sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-md">
      <div className="rounded-2xl border border-white/10 bg-navy/95 p-5 text-sm text-slate-300 shadow-2xl backdrop-blur-xl">
        <p className="font-display text-base font-semibold text-white">Your privacy, your choice</p>
        <p className="mt-2 leading-relaxed">
          We use essential storage to run this site. With your permission we also use analytics to improve it and marketing tags to measure our ads.{' '}
          <Link to="/privacy" className="text-cyan underline-offset-2 hover:underline">Privacy policy</Link>
        </p>
        {custom && (
          <div className="mt-4 space-y-3">
            <Toggle label="Essential" desc="Required for forms, demos and security." checked disabled />
            <Toggle label="Analytics" desc="Anonymous usage statistics (Google Analytics)." checked={prefs.analytics} onChange={(v) => setPrefs((p) => ({ ...p, analytics: v }))} />
            <Toggle label="Marketing" desc="Ad measurement (Google Ads, Meta, TikTok)." checked={prefs.marketing} onChange={(v) => setPrefs((p) => ({ ...p, marketing: v }))} />
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {custom ? (
            <button className="btn-primary !px-4 !py-2.5" onClick={() => save(prefs)}>Save preferences</button>
          ) : (
            <button className="btn-ghost !px-4 !py-2.5" onClick={() => setCustom(true)}>Customise</button>
          )}
          <button className="btn-ghost !px-4 !py-2.5" onClick={() => save({ analytics: false, marketing: false })}>Essential only</button>
          <button className="btn-cyan !px-4 !py-2.5" onClick={() => save({ analytics: true, marketing: true })}>Accept all</button>
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, desc, checked, onChange, disabled }) {
  return (
    <label className={`flex items-start justify-between gap-4 rounded-xl border border-white/10 p-3 ${disabled ? 'opacity-70' : 'cursor-pointer'}`}>
      <span>
        <span className="block font-medium text-white">{label}</span>
        <span className="block text-xs text-slate-q">{desc}</span>
      </span>
      <input type="checkbox" className="mt-1 h-5 w-5 accent-cyan" checked={checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} />
    </label>
  );
}
