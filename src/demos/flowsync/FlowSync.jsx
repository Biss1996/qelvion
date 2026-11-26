import { useEffect, useRef, useState } from 'react';
import {
  LuPlay, LuShoppingCart, LuPackage, LuCircleCheck, LuFileText, LuSend, LuRefreshCw, LuGitBranch, LuTruck, LuLoaderCircle, LuCircleX,
  LuTriangleAlert, LuClock, LuBraces, LuListChecks, LuSettings, LuHistory, LuZap, LuSquare,
} from 'react-icons/lu';
import { useStored, cx } from '../../lib/hooks.js';
import { demoKey, useDemo } from '../DemoRunner.jsx';

const K = (k) => demoKey('flowsync', k);
// International sample orders (prices stored in the KES base and shown in USD in international mode).
const ORDERS_INTL = [
  { id: 'ORD-8841', customer: 'Jordan Blake (US)', phone: '+1 (415) •••-0142', email: 'jordan@example.com', items: [{ sku: 'TEA-KG-500', name: 'Kenyan black tea 500g', qty: 12, price: 650 }, { sku: 'MUG-SET', name: 'Ceramic mug set', qty: 2, price: 1999 }] },
  { id: 'ORD-8842', customer: 'Harper & Co. (UK)', phone: '+44 7700 •••902', email: 'orders@example.co.uk', items: [{ sku: 'HDP-ANC', name: 'Pulse ANC Headphones', qty: 3, price: 12999 }] },
  { id: 'ORD-8843', customer: 'Maple Hotels (Canada)', phone: '+1 (647) •••-0156', email: 'procurement@example.ca', items: [{ sku: 'TOWEL-WHT', name: 'Bath towel (white)', qty: 120, price: 850 }, { sku: 'SOAP-BOX', name: 'Guest soap (box of 100)', qty: 4, price: 3200 }] },
];
const ORDERS = [
  { id: 'ORD-5531', customer: 'Achieng Otieno', phone: '+2547•••••481', email: 'achieng@example.com', items: [{ sku: 'TEA-KG-500', name: 'Kericho Gold Tea 500g', qty: 6, price: 650 }, { sku: 'MUG-SET', name: 'Ceramic mug set', qty: 1, price: 1999 }] },
  { id: 'ORD-5532', customer: 'Brian Kiprono', phone: '+2547•••••902', email: 'brian@example.com', items: [{ sku: 'HDP-ANC', name: 'Pulse ANC Headphones', qty: 1, price: 12999 }] },
  { id: 'ORD-5533', customer: 'Coast Hotels Ltd', phone: '+2547•••••156', email: 'procurement@example.com', items: [{ sku: 'TOWEL-WHT', name: 'Bath towel (white)', qty: 120, price: 850 }, { sku: 'SOAP-BOX', name: 'Guest soap (box of 100)', qty: 4, price: 3200 }] },
];
const STEPS = [
  { id: 'trigger', title: 'New order received', sub: 'Webhook · store.order.created', icon: LuShoppingCart },
  { id: 'inventory', title: 'Check inventory', sub: 'Query stock for each SKU', icon: LuPackage },
  { id: 'reorder', title: 'Create purchase order', sub: 'Branch: low stock → notify purchasing', icon: LuTruck, branch: true },
  { id: 'confirm', title: 'Confirm order', sub: 'Reserve stock · set ETA', icon: LuCircleCheck },
  { id: 'invoice', title: 'Generate invoice', sub: 'PDF from template · local tax rules', icon: LuFileText },
  { id: 'notify', title: 'Notify customer', sub: 'SMS · WhatsApp · Email', icon: LuSend },
  { id: 'status', title: 'Update order status', sub: 'PATCH /orders/:id', icon: LuRefreshCw },
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function FlowSync() {
  const { interact, money: m } = useDemo();
  const orders = m.intl ? ORDERS_INTL : ORDERS;
  const tax = m.intl ? { label: 'Sales tax (illustrative) 8%', rate: 0.08 } : { label: 'VAT 16%', rate: 0.16 };
  const [orderId, setOrderId] = useState(ORDERS[0].id);
  const [cfg, setCfg] = useStored(K('cfg'), { lowStock: false, notifyFail: false, sms: true, whatsapp: true, email: true, invoice: true });
  const [history, setHistory] = useStored(K('history'), []);
  const [state, setState] = useState({});
  const [payloads, setPayloads] = useState({});
  const [log, setLog] = useState([]);
  const [running, setRunning] = useState(false);
  const [selected, setSelected] = useState('trigger');
  const [tab, setTab] = useState('log');
  const [speed, setSpeed] = useState(1);
  const [invoice, setInvoice] = useState(null);
  const cancel = useRef(false);
  useEffect(() => () => { cancel.current = true; }, []);

  const order = orders.find((o) => o.id === orderId) || orders[0];
  const add = (level, msg) => setLog((l) => [...l, { t: new Date().toLocaleTimeString(), level, msg }]);
  const mark = (id, s) => setState((x) => ({ ...x, [id]: s }));
  const io = (id, input, output) => setPayloads((p) => ({ ...p, [id]: { input, output } }));
  const wait = (ms) => sleep(ms / speed);

  const run = async () => {
    cancel.current = false; setRunning(true); setState({}); setPayloads({}); setLog([]); setInvoice(null); setTab('log');
    const started = Date.now(); const runId = 'run_' + started.toString(36);
    let ok = true;
    interact('run_workflow');
    try {
      const subtotal = order.items.reduce((a, i) => a + i.qty * m.unit(i.price), 0); // in display currency
      // 1 trigger
      mark('trigger', 'running'); setSelected('trigger'); add('info', `▶ ${runId} started for ${order.id}`); await wait(700);
      io('trigger', { event: 'store.order.created', order_id: order.id }, { order_id: order.id, customer: order.customer, items: order.items.length, subtotal });
      mark('trigger', 'success'); add('ok', `Received ${order.id} from ${order.customer} (${order.items.length} line items)`);
      // 2 inventory
      if (cancel.current) throw new Error('cancelled');
      mark('inventory', 'running'); setSelected('inventory'); add('info', 'Checking stock levels…'); await wait(1100);
      const stock = order.items.map((i, k) => ({ sku: i.sku, requested: i.qty, available: cfg.lowStock && k === 0 ? Math.max(0, Math.floor(i.qty / 3)) : i.qty + 40 }));
      const short = stock.filter((s) => s.available < s.requested);
      io('inventory', { skus: order.items.map((i) => i.sku) }, { stock, all_available: !short.length });
      if (short.length) { mark('inventory', 'warning'); add('warn', `Low stock on ${short.map((s) => s.sku).join(', ')} — taking reorder branch`); }
      else { mark('inventory', 'success'); add('ok', 'All items in stock'); }
      // 3 branch
      if (short.length) {
        mark('reorder', 'running'); setSelected('reorder'); await wait(1000);
        const po = { po: 'PO-' + Math.floor(Math.random() * 9000 + 1000), supplier: 'Default supplier', lines: short.map((s) => ({ sku: s.sku, qty: s.requested - s.available + 20 })) };
        io('reorder', { short }, { ...po, notified: 'purchasing@example.com', backorder_eta_days: 3 });
        mark('reorder', 'success'); add('ok', `${po.po} raised and purchasing team notified · backorder ETA 3 days`);
      } else { mark('reorder', 'skipped'); }
      // 4 confirm
      mark('confirm', 'running'); setSelected('confirm'); await wait(800);
      const eta = short.length ? '3–4 days (partial backorder)' : 'Next business day';
      io('confirm', { order_id: order.id }, { reserved: stock.map((s) => ({ sku: s.sku, qty: Math.min(s.available, s.requested) })), eta });
      mark('confirm', 'success'); add('ok', `Order confirmed · ETA ${eta}`);
      // 5 invoice
      if (cfg.invoice) {
        mark('invoice', 'running'); setSelected('invoice'); add('info', 'Rendering invoice template…'); await wait(1200);
        const vat = Math.round(subtotal * tax.rate * 100) / 100;
        const inv = { currency: m.currency, taxLabel: tax.label, number: 'INV-' + Math.floor(Math.random() * 90000 + 10000), order: order.id, customer: order.customer, items: order.items, subtotal, vat, total: Math.round((subtotal + vat) * 100) / 100, issued: new Date().toLocaleDateString() };
        setInvoice(inv); io('invoice', { order_id: order.id, template: 'invoice-default-v3' }, { invoice_number: inv.number, total: inv.total, pdf_url: `https://files.example.com/invoices/${inv.number}.pdf (signed, 10 min)` });
        mark('invoice', 'success'); add('ok', `${inv.number} generated · ${m.f(inv.total)} incl. ${m.intl ? 'tax' : 'VAT'}`);
      } else { mark('invoice', 'skipped'); add('info', 'Invoice step disabled — skipped'); }
      // 6 notify with retry
      mark('notify', 'running'); setSelected('notify');
      const channels = ['sms', 'whatsapp', 'email'].filter((c) => cfg[c]);
      const results = {};
      for (const ch of channels) {
        let attempt = 0;
        while (true) { // eslint-disable-line no-constant-condition
          attempt++;
          await wait(600);
          const fail = cfg.notifyFail && ch === 'email' && attempt < 3;
          if (!fail) { results[ch] = { status: 'delivered', attempts: attempt }; add('ok', `${ch.toUpperCase()} sent to ${ch === 'email' ? order.email : order.phone}${attempt > 1 ? ` (attempt ${attempt})` : ''}`); break; }
          mark('notify', 'retrying'); add('error', `${ch.toUpperCase()} provider timeout (attempt ${attempt}) — retrying in ${attempt * 1}s with backoff`);
          await wait(attempt * 1000);
          mark('notify', 'running');
        }
      }
      io('notify', { channels, template: 'order_confirmed', to: order.customer }, results);
      mark('notify', channels.length ? 'success' : 'skipped'); if (!channels.length) add('warn', 'No channels enabled');
      // 7 status
      mark('status', 'running'); setSelected('status'); await wait(700);
      io('status', { order_id: order.id, status: 'confirmed' }, { order_id: order.id, status: short.length ? 'confirmed_partial_backorder' : 'confirmed_awaiting_dispatch', updated_at: new Date().toISOString() });
      mark('status', 'success'); add('ok', 'Order status updated ✓');
    } catch (e) {
      ok = false; add('error', e.message === 'cancelled' ? 'Run cancelled' : `Failed: ${e.message}`);
    }
    const dur = ((Date.now() - started) / 1000).toFixed(1);
    add(ok ? 'ok' : 'error', `■ ${runId} ${ok ? 'completed' : 'stopped'} in ${dur}s`);
    setHistory((h) => [{ id: runId, order: order.id, ok, dur, at: new Date().toISOString(), branch: cfg.lowStock, retries: cfg.notifyFail && cfg.email }, ...h].slice(0, 12));
    setRunning(false);
  };

  return (
    <div className="min-h-[calc(100dvh-48px)] bg-[#0A1410] font-sans text-emerald-50">
      <div className="border-b border-emerald-500/10 bg-[#0D1B15]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <span className="flex items-center gap-2 font-display font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-green-500 text-[#0A1410]"><LuZap /></span>FlowSync</span>
          <span className="hidden text-sm text-emerald-200/50 sm:inline">/ Order fulfilment workflow</span>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <select disabled={running} value={orderId} onChange={(e) => setOrderId(e.target.value)} className="rounded-lg border border-emerald-500/20 bg-[#0A1410] px-2 py-2 text-sm" aria-label="Sample order">{orders.map((o) => <option key={o.id} value={o.id}>{o.id} · {o.customer}</option>)}</select>
            <select value={speed} onChange={(e) => setSpeed(+e.target.value)} className="rounded-lg border border-emerald-500/20 bg-[#0A1410] px-2 py-2 text-sm" aria-label="Speed"><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option></select>
            {running ? <button onClick={() => { cancel.current = true; }} className="flex items-center gap-2 rounded-lg bg-red-500/90 px-4 py-2 text-sm font-semibold"><LuSquare /> Stop</button>
              : <button onClick={run} className="flex items-center gap-2 rounded-lg bg-green-500 px-4 py-2 text-sm font-bold text-[#0A1410] hover:bg-green-400" data-testid="run-workflow"><LuPlay /> Run workflow</button>}
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-5 p-4 lg:grid-cols-[1.15fr_1fr]">
        {/* Canvas */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-500/10 bg-[#0D1B15] p-4 sm:p-6" style={{ backgroundImage: 'radial-gradient(rgba(52,211,153,.12) 1px, transparent 1px)', backgroundSize: '22px 22px' }}>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-emerald-200/40">Workflow canvas · safe simulation</p>
          <ol className="relative mx-auto max-w-md">
            {STEPS.map((s, i) => {
              const st = state[s.id] || (s.id === 'invoice' && !cfg.invoice ? 'disabled' : 'idle');
              const I = s.icon;
              return (
                <li key={s.id} className={cx('relative', s.branch ? 'ml-10 sm:ml-16' : '')}>
                  {i > 0 && <span className={cx('absolute -top-4 left-7 h-4 w-0.5', ['success', 'warning'].includes(state[STEPS[i - 1].id]) ? 'bg-green-400' : 'bg-emerald-500/20')} />}
                  {s.branch && <span className="absolute -left-6 top-1/2 flex items-center text-amber-300/70 sm:-left-12"><LuGitBranch className="h-4 w-4" /></span>}
                  <button onClick={() => { setSelected(s.id); setTab('payload'); }} className={cx('mb-4 flex w-full items-center gap-3 rounded-xl border p-3 text-left transition',
                    st === 'running' || st === 'retrying' ? 'border-green-400 bg-green-400/10 shadow-[0_0_24px_-6px_rgba(74,222,128,.6)]' : st === 'success' ? 'border-green-500/40 bg-[#10241B]' : st === 'warning' ? 'border-amber-400/60 bg-amber-400/10' : st === 'skipped' || st === 'disabled' ? 'border-dashed border-emerald-500/15 opacity-50' : 'border-emerald-500/15 bg-[#0F1F18]',
                    selected === s.id && 'ring-2 ring-emerald-300/40')} data-testid={`step-${s.id}`}>
                    <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-lg', s.branch ? 'bg-amber-400/15 text-amber-300' : 'bg-green-500/15 text-green-300')}><I className="h-5 w-5" /></span>
                    <span className="min-w-0 flex-1"><b className="block text-sm">{s.title}</b><span className="block truncate text-xs text-emerald-200/50">{s.sub}</span></span>
                    <StepBadge s={st} />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Inspector */}
        <div className="flex min-h-[420px] flex-col rounded-2xl border border-emerald-500/10 bg-[#0D1B15]">
          <div className="flex border-b border-emerald-500/10 text-sm">
            {[['log', 'Run log', LuListChecks], ['payload', 'Payload', LuBraces], ['settings', 'Settings', LuSettings], ['history', 'History', LuHistory]].map(([k, l, I]) => (
              <button key={k} onClick={() => setTab(k)} className={cx('flex flex-1 items-center justify-center gap-1.5 py-3', tab === k ? 'border-b-2 border-green-400 text-white' : 'text-emerald-200/50')}><I className="h-4 w-4" /><span className="hidden sm:inline">{l}</span></button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {tab === 'log' && (
              <ol className="space-y-1.5 font-mono text-xs">
                {!log.length && <li className="py-10 text-center font-sans text-sm text-emerald-200/40">Press “Run workflow” to execute each step.</li>}
                {log.map((l, i) => <li key={i} className={cx(l.level === 'ok' ? 'text-green-300' : l.level === 'warn' ? 'text-amber-300' : l.level === 'error' ? 'text-red-300' : 'text-emerald-100/70')}><span className="text-emerald-200/30">{l.t}</span> {l.msg}</li>)}
              </ol>
            )}
            {tab === 'payload' && (
              <div className="text-xs">
                <p className="mb-2 font-sans text-sm font-semibold">{STEPS.find((s) => s.id === selected)?.title}</p>
                {payloads[selected] ? (<>
                  <p className="font-sans text-emerald-200/50">Input</p><pre className="mt-1 overflow-x-auto rounded-lg bg-black/30 p-3 text-emerald-100/80">{JSON.stringify(payloads[selected].input, null, 2)}</pre>
                  <p className="mt-3 font-sans text-emerald-200/50">Output</p><pre className="mt-1 overflow-x-auto rounded-lg bg-black/30 p-3 text-green-300">{JSON.stringify(payloads[selected].output, null, 2)}</pre>
                </>) : <p className="font-sans text-emerald-200/40">No data yet — run the workflow, then click a step.</p>}
              </div>
            )}
            {tab === 'settings' && (
              <div className="space-y-3 text-sm">
                <p className="text-xs uppercase tracking-wider text-emerald-200/40">Scenarios</p>
                <Toggle label="Simulate low stock (branch)" on={cfg.lowStock} set={(v) => setCfg({ ...cfg, lowStock: v })} disabled={running} />
                <Toggle label="Simulate email provider outage (retries)" on={cfg.notifyFail} set={(v) => setCfg({ ...cfg, notifyFail: v })} disabled={running} />
                <p className="pt-2 text-xs uppercase tracking-wider text-emerald-200/40">Steps & channels</p>
                <Toggle label="Generate invoice" on={cfg.invoice} set={(v) => setCfg({ ...cfg, invoice: v })} disabled={running} />
                {['sms', 'whatsapp', 'email'].map((c) => <Toggle key={c} label={`Notify via ${c === 'sms' ? 'SMS' : c === 'whatsapp' ? 'WhatsApp' : 'Email'}`} on={cfg[c]} set={(v) => setCfg({ ...cfg, [c]: v })} disabled={running} />)}
              </div>
            )}
            {tab === 'history' && (
              <ul className="space-y-2 text-sm">
                {!history.length && <li className="py-10 text-center text-emerald-200/40">No runs yet.</li>}
                {history.map((h) => <li key={h.id} className="flex items-center justify-between rounded-lg bg-black/20 px-3 py-2.5"><span className="flex items-center gap-2">{h.ok ? <LuCircleCheck className="text-green-400" /> : <LuCircleX className="text-red-400" />}<span><b className="font-mono text-xs">{h.id}</b><span className="block text-xs text-emerald-200/50">{h.order}{h.branch ? ' · branch' : ''}{h.retries ? ' · retries' : ''}</span></span></span><span className="flex items-center gap-1 text-xs text-emerald-200/60"><LuClock className="h-3 w-3" />{h.dur}s</span></li>)}
              </ul>
            )}
          </div>
          {invoice && (
            <div className="m-4 mt-0 rounded-xl bg-white p-4 text-xs text-slate-800">
              <div className="flex justify-between"><b className="text-sm">{invoice.number}</b><span>{invoice.issued}</span></div>
              <p className="text-slate-500">Bill to {invoice.customer} · {invoice.order}</p>
              <table className="mt-2 w-full"><tbody>{invoice.items.map((it) => <tr key={it.sku}><td className="py-0.5">{it.qty} × {it.name}</td><td className="text-right">{m.f(it.qty * m.unit(it.price))}</td></tr>)}<tr className="border-t"><td className="pt-1">{invoice.taxLabel}</td><td className="pt-1 text-right">{m.f(invoice.vat)}</td></tr><tr className="font-bold"><td>Total</td><td className="text-right">{m.f(invoice.total)}</td></tr></tbody></table>
            </div>
          )}
        </div>
      </div>
      <p className="pb-6 text-center text-xs text-emerald-200/30">All steps run in a sandbox: no real messages, invoices or purchase orders are created.</p>
    </div>
  );
}

function StepBadge({ s }) {
  if (s === 'running') return <LuLoaderCircle className="h-5 w-5 animate-spin text-green-300" />;
  if (s === 'retrying') return <span className="flex items-center gap-1 text-xs text-amber-300"><LuRefreshCw className="h-4 w-4 animate-spin" /> retry</span>;
  if (s === 'success') return <LuCircleCheck className="h-5 w-5 text-green-400" />;
  if (s === 'warning') return <LuTriangleAlert className="h-5 w-5 text-amber-300" />;
  if (s === 'skipped') return <span className="text-[10px] uppercase text-emerald-200/40">skipped</span>;
  if (s === 'disabled') return <span className="text-[10px] uppercase text-emerald-200/40">off</span>;
  return <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/30" />;
}

function Toggle({ label, on, set, disabled }) {
  return (
    <label className={cx('flex items-center justify-between gap-3 rounded-lg bg-black/20 px-3 py-2.5', disabled ? 'opacity-50' : 'cursor-pointer')}>
      <span>{label}</span>
      <input type="checkbox" className="h-4 w-4 accent-green-500" checked={on} disabled={disabled} onChange={(e) => set(e.target.checked)} />
    </label>
  );
}
