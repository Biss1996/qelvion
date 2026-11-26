import { useEffect, useRef, useState } from 'react';
import { LuSmartphone, LuLoaderCircle, LuCircleCheck, LuCircleX, LuServer } from 'react-icons/lu';
import { api } from '../lib/api.js';

/**
 * Runs a simulated M-Pesa STK Push through the real server pipeline:
 * initiate → pending → provider callback (simulated) → server verification → paid/failed.
 * No money moves: demo payments always use the "simulated" provider on the server.
 */
export default function MpesaSimulator({ amount, reference, description = 'Demo payment', onResult, compact = false, merchant = 'QELVION DEMO' }) {
  const [phone, setPhone] = useState('0712345678');
  const [state, setState] = useState('idle'); // idle | sending | pending | paid | failed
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
        if (r.status === 'paid') { setState('paid'); add(`Callback verified ✓ receipt ${r.receipt}`); onResult?.(r); return; }
        if (r.status === 'failed' || r.status === 'cancelled') { setState('failed'); add(`Payment ${r.status}: ${r.result_desc}`); onResult?.(r); return; }
        if (n > 40) { setState('failed'); add('Timed out waiting for callback'); return; }
        poll(id, n + 1);
      } catch (e) { setState('failed'); setErr(e.message); }
    }, 1000);
  };

  const start = async (e) => {
    e?.preventDefault();
    setErr(''); setLog([]); setState('sending');
    add('POST /api/payments/stk — server signs the request with secret credentials');
    try {
      const r = await api('/api/payments/stk', { method: 'POST', body: { phone, amount, reference, description, context: 'demo' } });
      setTx(r); setState('pending');
      add(`Provider acknowledged · CheckoutRequestID ${r.checkout_request_id.slice(0, 18)}…`);
      add('Waiting for customer PIN and provider callback (not proof of payment yet)');
      poll(r.id);
    } catch (e2) {
      setState('idle'); setErr(e2.details?.phone || e2.message);
    }
  };

  return (
    <div className={`rounded-2xl border border-ink/10 bg-white ${compact ? 'p-4' : 'p-5 sm:p-6'}`}>
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 font-semibold"><span className="rounded-md bg-emerald-600 px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-white">M-PESA</span> Pay KES {Number(amount).toLocaleString()}</p>
        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Simulation</span>
      </div>

      {state === 'idle' || state === 'sending' ? (
        <form onSubmit={start} className="mt-4">
          <label className="label" htmlFor="mpesa-phone">M-Pesa phone number</label>
          <div className="flex gap-2">
            <input id="mpesa-phone" className="field" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="07XX XXX XXX" />
            <button className="btn shrink-0 bg-emerald-600 text-white hover:bg-emerald-700" disabled={state === 'sending'}>
              {state === 'sending' ? <LuLoaderCircle className="animate-spin" /> : <LuSmartphone />} Pay
            </button>
          </div>
          {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
          <p className="mt-2 text-xs text-slate-500">Tip: numbers ending in <b>000</b> simulate a cancelled prompt, <b>111</b> insufficient funds.</p>
        </form>
      ) : (
        <div className="mt-4">
          {state === 'pending' && (
            <div className="flex items-center gap-4 rounded-xl bg-emerald-50 p-4">
              <div className="relative grid h-14 w-10 shrink-0 place-items-center rounded-lg border-2 border-emerald-700/40 bg-white">
                <span className="absolute -right-1 -top-1 h-3 w-3 animate-ping rounded-full bg-emerald-500" />
                <LuSmartphone className="text-emerald-700" />
              </div>
              <div className="text-sm">
                <p className="font-semibold text-emerald-900">Check your phone</p>
                <p className="text-emerald-800">“Do you want to pay KES {Number(amount).toLocaleString()} to {merchant}? Enter M-PESA PIN”</p>
              </div>
            </div>
          )}
          {state === 'paid' && (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-900">
              <LuCircleCheck className="h-7 w-7 shrink-0 text-emerald-600" />
              <div><p className="font-semibold">Payment verified</p><p className="text-sm">Receipt <b>{tx?.receipt}</b> · {tx?.phone_masked}</p></div>
            </div>
          )}
          {state === 'failed' && (
            <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-900">
              <LuCircleX className="h-7 w-7 shrink-0 text-red-600" />
              <div><p className="font-semibold">Payment not completed</p><p className="text-sm">{tx?.result_desc || err}</p>
                <button className="mt-1 text-sm font-semibold underline" onClick={() => { setState('idle'); setLog([]); }}>Try again</button></div>
            </div>
          )}
        </div>
      )}

      {log.length > 0 && !compact && (
        <ol className="mt-4 space-y-1.5 rounded-xl bg-ink p-3 font-mono text-[11px] leading-relaxed text-emerald-300">
          <li className="flex items-center gap-1.5 text-white/60"><LuServer /> server log</li>
          {log.map((l, i) => <li key={i}><span className="text-white/40">{l.t}</span> {l.m}</li>)}
        </ol>
      )}
    </div>
  );
}
