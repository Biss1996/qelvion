import { useEffect, useRef, useState } from 'react';
import { LuCreditCard, LuLoaderCircle, LuCircleCheck, LuCircleX, LuLock, LuShieldCheck, LuServer } from 'react-icons/lu';
import { api } from '../lib/api.js';

// Test cards (same convention as major gateways). Card numbers never leave this component:
// only the *scenario* is sent to our server, just as a real gateway tokenises cards in the browser.
const CARDS = [
  { n: '4242 4242 4242 4242', scenario: 'success', label: 'Succeeds' },
  { n: '4000 0027 6000 3184', scenario: 'success', threeDS: true, label: 'Requires 3-D Secure' },
  { n: '4000 0000 0000 0002', scenario: 'declined', label: 'Declined' },
  { n: '4000 0000 0000 9995', scenario: 'insufficient', label: 'Insufficient funds' },
];
// amount: whole shillings for KES, minor units (cents) for other currencies
const usd = (amt, cur) => (cur === 'KES' ? `KES ${Math.round(amt).toLocaleString('en-KE')}` : new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(amt / 100));

/**
 * Simulated international card checkout through the real server pipeline:
 * create payment intent → (3-D Secure) → gateway webhook → server verification → paid / failed.
 * @param amount  amount in minor units (cents)
 */
export default function CardCheckout({ amount, currency = 'USD', reference, description = 'Demo payment', onResult, compact = false, accent = 'bg-slate-900 hover:bg-black' }) {
  const [card, setCard] = useState(CARDS[0]);
  const [name, setName] = useState('Alex Morgan');
  const [state, setState] = useState('idle'); // idle | 3ds | sending | pending | paid | failed
  const [tx, setTx] = useState(null);
  const [log, setLog] = useState([]);
  const [err, setErr] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const add = (m) => setLog((l) => [...l, { t: new Date().toLocaleTimeString(), m }]);

  const poll = (id, n = 0) => {
    timer.current = setTimeout(async () => {
      try {
        const r = await api(`/api/payments/${id}`);
        setTx(r);
        if (r.status === 'paid') { setState('paid'); add(`Webhook verified ✓ charge ${r.receipt}`); onResult?.(r); return; }
        if (['failed', 'cancelled', 'timeout'].includes(r.status)) { setState('failed'); add(`Payment ${r.status}: ${r.result_desc}`); onResult?.(r); return; }
        if (n > 30) { setState('failed'); add('Timed out waiting for gateway'); return; }
        poll(id, n + 1);
      } catch (e) { setState('failed'); setErr(e.message); }
    }, 800);
  };

  const charge = async () => {
    setState('sending'); setErr('');
    add('Card tokenised in the browser → server creates a payment intent');
    try {
      const r = await api('/api/payments/card', { method: 'POST', body: { context: 'demo', amount, currency, reference, description, scenario: card.scenario } });
      setTx(r); setState('pending'); add(`Intent ${r.checkout_request_id.slice(0, 18)}… awaiting gateway webhook`);
      poll(r.id);
    } catch (e) { setState('idle'); setErr(e.message); }
  };

  const start = (e) => {
    e.preventDefault(); setLog([]);
    if (card.threeDS) { setState('3ds'); add('Bank requested 3-D Secure authentication'); return; }
    charge();
  };

  return (
    <div className={`rounded-2xl border border-slate-200 bg-white text-slate-800 ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 font-semibold"><LuCreditCard /> Pay {usd(amount, currency)}</p>
        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Simulation</span>
      </div>

      {(state === 'idle' || state === 'sending') && (
        <form onSubmit={start} className="mt-4 space-y-3">
          <label className="block text-sm font-medium">Test card
            <select className="field mt-1 !py-2.5 font-mono text-sm" value={card.n} onChange={(e) => setCard(CARDS.find((c) => c.n === e.target.value))} data-testid="test-card">
              {CARDS.map((c) => <option key={c.n} value={c.n}>{c.n} — {c.label}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-3 gap-2">
            <label className="col-span-1 block text-sm font-medium">Expiry<input className="field mt-1 !py-2.5" value="12 / 30" readOnly /></label>
            <label className="col-span-1 block text-sm font-medium">CVC<input className="field mt-1 !py-2.5" value="123" readOnly /></label>
            <label className="col-span-1 block text-sm font-medium">ZIP<input className="field mt-1 !py-2.5" value="10001" readOnly /></label>
          </div>
          <label className="block text-sm font-medium">Name on card<input className="field mt-1 !py-2.5" value={name} onChange={(e) => setName(e.target.value)} /></label>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button className={`btn w-full !py-3 text-white ${accent}`} disabled={state === 'sending'} data-testid="card-pay">
            {state === 'sending' ? <LuLoaderCircle className="animate-spin" /> : <LuLock />} Pay {usd(amount, currency)}
          </button>
          <p className="flex items-center gap-1.5 text-xs text-slate-500"><LuShieldCheck /> Test cards only — never enter a real card in a demo.</p>
        </form>
      )}

      {state === '3ds' && (
        <div className="mt-4 rounded-xl border border-slate-200 p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Your bank · 3-D Secure</p>
          <p className="mt-2 text-sm">Approve the payment of <b>{usd(amount, currency)}</b> to complete your purchase.</p>
          <div className="mt-4 flex justify-center gap-2">
            <button className="btn bg-emerald-600 text-white" onClick={() => { add('3-D Secure approved'); charge(); }} data-testid="3ds-approve">Approve</button>
            <button className="btn border" onClick={() => { add('3-D Secure cancelled by customer'); setState('failed'); setTx({ result_desc: 'Authentication was cancelled.' }); }}>Cancel</button>
          </div>
        </div>
      )}

      {state === 'pending' && <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm"><LuLoaderCircle className="h-5 w-5 animate-spin text-slate-500" /> Confirming with the card gateway…</div>}
      {state === 'paid' && <div className="mt-4 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-900"><LuCircleCheck className="h-7 w-7 shrink-0 text-emerald-600" /><div><p className="font-semibold">Payment successful</p><p className="text-sm">Charge <b>{tx?.receipt}</b> · card ending {card.n.slice(-4)}</p></div></div>}
      {state === 'failed' && (
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-900">
          <LuCircleX className="h-7 w-7 shrink-0 text-red-600" />
          <div><p className="font-semibold">Payment not completed</p><p className="text-sm">{tx?.result_desc || err}</p><button className="mt-1 text-sm font-semibold underline" onClick={() => { setState('idle'); setLog([]); }}>Try another card</button></div>
        </div>
      )}

      {log.length > 0 && !compact && (
        <ol className="mt-4 space-y-1.5 rounded-xl bg-ink p-3 font-mono text-[11px] leading-relaxed text-sky-300">
          <li className="flex items-center gap-1.5 text-white/60"><LuServer /> server log</li>
          {log.map((l, i) => <li key={i}><span className="text-white/40">{l.t}</span> {l.m}</li>)}
        </ol>
      )}
    </div>
  );
}
