import { useMemo, useState } from 'react';
import {
  LuLayoutDashboard, LuShoppingCart, LuUsers, LuPackage, LuFileText, LuReceipt, LuChartColumn, LuUserCog, LuPlus, LuTrash2, LuX, LuSearch,
  LuTrendingUp, LuTrendingDown, LuTriangleAlert, LuLock, LuPrinter, LuCircleCheck, LuMenu, LuBoxes,
} from 'react-icons/lu';
import { useStored, cx } from '../../lib/hooks.js';
import { demoKey, useDemo } from '../DemoRunner.jsx';
import { seed, ROLES, EXPENSE_CATEGORIES, invTotal, invCost, invStatus } from './data.js';

const K = (k) => demoKey('suite', k);

/** Region-aware formatting: KES + M-Pesa locally, USD + card internationally (historic "M-Pesa" payments show as card). */
function useMoney() {
  const { money: m } = useDemo();
  return {
    m,
    fmtKES: (kes) => m.k(kes),
    methods: m.intl ? ['Card', 'Bank', 'Cash'] : ['M-Pesa', 'Bank', 'Cash'],
    ml: (x) => (m.intl && x === 'M-Pesa' ? 'Card' : x),
  };
}
const MODULES = [
  ['dashboard', 'Dashboard', LuLayoutDashboard], ['sales', 'New sale', LuShoppingCart], ['customers', 'Customers', LuUsers], ['inventory', 'Inventory', LuPackage],
  ['invoices', 'Invoices', LuFileText], ['expenses', 'Expenses', LuReceipt], ['reports', 'Reports', LuChartColumn], ['users', 'Users & roles', LuUserCog],
];
const monthKey = (d) => d.slice(0, 7);
const monthLabel = (k) => new Date(k + '-01').toLocaleDateString('en-KE', { month: 'short' });

export default function Suite() {
  const { interact } = useDemo();
  const [data, setData] = useStored(K('data'), seed);
  const [role, setRole] = useStored(K('role'), 'Owner');
  const [mod, setMod] = useState('dashboard');
  const [nav, setNav] = useState(false);
  const can = (p) => ROLES[role].can.includes(p);
  const update = (fn) => setData((d) => fn(structuredClone(d)));
  const active = can(mod) ? mod : ROLES[role].can.find((m) => MODULES.some(([k]) => k === m));

  return (
    <div className="flex min-h-[calc(100dvh-48px)] bg-[#F3F6F4] font-sans text-slate-800">
      <aside className={cx('fixed top-12 bottom-0 left-0 z-40 w-60 flex-col border-r border-emerald-900/10 bg-[#0E2A22] p-3 text-emerald-50 lg:static lg:flex', nav ? 'flex' : 'hidden')}>
        <div className="flex items-center gap-2 px-2 py-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400 font-bold text-emerald-950"><LuBoxes /></span><span><b className="block text-sm leading-tight">Mwangaza Supplies</b><span className="text-[11px] text-emerald-200/70">Business Suite</span></span></div>
        <nav className="mt-3 flex-1 space-y-0.5">
          {MODULES.map(([k, l, I]) => (
            <button key={k} onClick={() => { if (can(k)) { setMod(k); setNav(false); interact(`open_${k}`); } }} disabled={!can(k)} className={cx('flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm', active === k ? 'bg-emerald-400/15 text-white' : 'text-emerald-100/75 hover:bg-white/5', !can(k) && 'cursor-not-allowed opacity-40')}>
              <I className="h-4 w-4" /> {l} {!can(k) && <LuLock className="ml-auto h-3 w-3" />}
            </button>
          ))}
        </nav>
        <label className="mt-3 rounded-lg bg-white/5 p-3 text-xs text-emerald-100/80">Signed in as role
          <select value={role} onChange={(e) => { setRole(e.target.value); interact('switch_role'); }} className="mt-1 w-full rounded-md bg-emerald-950 px-2 py-1.5 text-sm text-white" data-testid="role-switch">{Object.keys(ROLES).map((r) => <option key={r}>{r}</option>)}</select>
        </label>
      </aside>
      {nav && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setNav(false)} />}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mb-5 flex items-center gap-3 lg:hidden"><button onClick={() => setNav(true)} className="rounded-lg border bg-white p-2" aria-label="Menu"><LuMenu /></button><b>{MODULES.find(([k]) => k === active)?.[1]}</b><span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">{role}</span></div>
        {active === 'dashboard' && <Dashboard data={data} go={setMod} />}
        {active === 'sales' && <Sales data={data} update={update} interact={interact} onDone={() => setMod(can('invoices') ? 'invoices' : 'sales')} />}
        {active === 'customers' && <Customers data={data} update={update} interact={interact} />}
        {active === 'inventory' && <Inventory data={data} update={update} canEdit={can('edit_inventory')} interact={interact} />}
        {active === 'invoices' && <Invoices data={data} update={update} canPay={can('record_payment')} interact={interact} />}
        {active === 'expenses' && <Expenses data={data} update={update} interact={interact} />}
        {active === 'reports' && <Reports data={data} />}
        {active === 'users' && <UsersRoles role={role} setRole={setRole} />}
      </main>
    </div>
  );
}

const Title = ({ children, right }) => <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-2xl font-bold">{children}</h1>{right}</div>;
const Card = ({ children, className = '' }) => <div className={cx('rounded-2xl border border-slate-200/80 bg-white p-5', className)}>{children}</div>;
const Btn = ({ children, className = '', ...p }) => <button className={cx('inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50', className)} {...p}>{children}</button>;
const StatusTag = ({ s }) => <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-semibold', s === 'Paid' ? 'bg-emerald-100 text-emerald-800' : s === 'Overdue' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800')}>{s}</span>;

function useMonthly(data) {
  return useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push(d.toISOString().slice(0, 7)); }
    return months.map((m) => {
      const inv = data.invoices.filter((x) => monthKey(x.date) === m);
      const revenue = inv.reduce((a, x) => a + invTotal(x), 0);
      const cogs = inv.reduce((a, x) => a + invCost(x), 0);
      const expenses = data.expenses.filter((x) => monthKey(x.date) === m).reduce((a, x) => a + x.amount, 0);
      return { m, revenue, cogs, expenses, profit: revenue - cogs - expenses };
    });
  }, [data]);
}

function Dashboard({ data, go }) {
  const { fmtKES, m, methods, ml } = useMoney(); // eslint-disable-line no-unused-vars
  const monthly = useMonthly(data);
  const cur = monthly[5]; const prev = monthly[4];
  const receivables = data.invoices.filter((i) => !i.paid).reduce((a, i) => a + invTotal(i), 0);
  const overdue = data.invoices.filter((i) => invStatus(i) === 'Overdue');
  const low = data.products.filter((p) => p.stock <= p.reorder);
  const pct = (a, b) => (b ? Math.round(((a - b) / b) * 100) : 0);
  const kpis = [['Revenue (this month)', fmtKES(cur.revenue), pct(cur.revenue, prev.revenue)], ['Gross profit', fmtKES(cur.revenue - cur.cogs), pct(cur.revenue - cur.cogs, prev.revenue - prev.cogs)], ['Receivables', fmtKES(receivables), null], ['Net profit (this month)', fmtKES(cur.profit), pct(cur.profit, prev.profit)]];
  const top = useMemo(() => {
    const m = {}; for (const i of data.invoices) for (const it of i.items) m[it.name] = (m[it.name] || 0) + it.qty * it.price;
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [data]);
  const max = Math.max(...monthly.map((x) => x.revenue), 1);
  return (
    <>
      <Title right={<Btn onClick={() => go('sales')}><LuPlus /> New sale</Btn>}>Good day 👋</Title>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {kpis.map(([k, v, d]) => (
          <Card key={k}><p className="text-xs text-slate-500">{k}</p><p className="mt-1 font-display text-xl font-bold sm:text-2xl">{v}</p>
            {d !== null && <p className={cx('mt-1 flex items-center gap-1 text-xs font-medium', d >= 0 ? 'text-emerald-600' : 'text-red-600')}>{d >= 0 ? <LuTrendingUp /> : <LuTrendingDown />}{d >= 0 ? '+' : ''}{d}% vs last month</p>}
          </Card>
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-center justify-between"><p className="font-semibold">Revenue vs expenses</p><span className="flex gap-3 text-xs text-slate-500"><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-emerald-500" /> Revenue</span><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-slate-300" /> Expenses</span></span></div>
          <div className="mt-6 flex h-52 items-end gap-3 sm:gap-6">
            {monthly.map((x) => (
              <div key={x.m} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-44 w-full items-end justify-center gap-1">
                  <div className="w-1/2 max-w-7 rounded-t-md bg-emerald-500" style={{ height: `${(x.revenue / max) * 100}%` }} title={fmtKES(x.revenue)} />
                  <div className="w-1/2 max-w-7 rounded-t-md bg-slate-300" style={{ height: `${(x.expenses / max) * 100}%` }} title={fmtKES(x.expenses)} />
                </div>
                <span className="text-xs text-slate-500">{monthLabel(x.m)}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <p className="font-semibold">Top products by sales</p>
          <ul className="mt-4 space-y-3">{top.map(([n, v]) => <li key={n}><div className="flex justify-between gap-2 text-sm"><span className="truncate">{n}</span><b className="whitespace-nowrap">{fmtKES(v)}</b></div><div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${(v / top[0][1]) * 100}%` }} /></div></li>)}</ul>
        </Card>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card>
          <p className="flex items-center gap-2 font-semibold"><LuTriangleAlert className="text-amber-500" /> Low stock ({low.length})</p>
          <ul className="mt-3 divide-y text-sm">{low.map((p) => <li key={p.id} className="flex justify-between py-2"><span>{p.name}</span><b className="text-amber-700">{p.stock} left (reorder at {p.reorder})</b></li>)}{!low.length && <li className="py-2 text-slate-500">All stock above reorder levels.</li>}</ul>
        </Card>
        <Card>
          <p className="font-semibold">Overdue invoices ({overdue.length})</p>
          <ul className="mt-3 divide-y text-sm">{overdue.slice(0, 5).map((i) => <li key={i.id} className="flex justify-between py-2"><span>{i.id} · {data.customers.find((c) => c.id === i.customerId)?.name}</span><b className="text-red-600">{fmtKES(invTotal(i))}</b></li>)}{!overdue.length && <li className="py-2 text-slate-500">No overdue invoices. 🎉</li>}</ul>
        </Card>
      </div>
    </>
  );
}

function Sales({ data, update, interact, onDone }) {
  const { fmtKES, m, methods, ml } = useMoney(); // eslint-disable-line no-unused-vars
  const [customerId, setCustomerId] = useState(data.customers[0].id);
  const [lines, setLines] = useState([]);
  const [methodState, setMethod] = useState(methods[0]);
  const method = [methods[0], 'Cash', 'Bank', 'Invoice (pay later)'].includes(methodState) ? methodState : methods[0];
  const [q, setQ] = useState('');
  const [done, setDone] = useState(null);
  const add = (p) => setLines((l) => (l.some((x) => x.productId === p.id) ? l.map((x) => (x.productId === p.id ? { ...x, qty: Math.min(p.stock, x.qty + 1) } : x)) : [...l, { productId: p.id, name: p.name, qty: 1, price: p.price, cost: p.cost }]));
  const total = lines.reduce((a, l) => a + l.qty * l.price, 0);
  const submit = () => {
    const id = `INV-${2400 + data.invoices.length}`;
    const now = new Date();
    update((d) => {
      d.invoices.unshift({ id, customerId, date: now.toISOString(), due: new Date(now.getTime() + 14 * 864e5).toISOString(), items: lines, paid: method !== 'Invoice (pay later)', paidAt: method !== 'Invoice (pay later)' ? now.toISOString() : null, method: method !== 'Invoice (pay later)' ? method : null });
      for (const l of lines) { const p = d.products.find((x) => x.id === l.productId); p.stock -= l.qty; }
      return d;
    });
    interact('record_sale');
    setDone({ id, total }); setLines([]);
  };
  const list = data.products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Title>New sale</Title>
      {done && <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-900"><span className="flex items-center gap-2"><LuCircleCheck /> Sale recorded — invoice <b>{done.id}</b> for {fmtKES(done.total)}. Stock updated.</span><button className="text-sm font-semibold underline" onClick={onDone}>View invoices</button></div>}
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <label className="relative block"><LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm" placeholder="Search products or SKU" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {list.map((p) => (
              <button key={p.id} disabled={p.stock <= 0} onClick={() => add(p)} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-left text-sm hover:border-emerald-400 disabled:opacity-40" data-testid="sale-product">
                <span><b className="block leading-tight">{p.name}</b><span className="text-xs text-slate-500">{p.sku} · {p.stock} in stock</span></span>
                <span className="whitespace-nowrap font-semibold text-emerald-700">{fmtKES(p.price)}</span>
              </button>
            ))}
          </div>
        </Card>
        <Card className="h-fit xl:sticky xl:top-16">
          <label className="block text-sm font-medium">Customer<select className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>{data.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <ul className="mt-4 divide-y text-sm">
            {lines.map((l) => (
              <li key={l.productId} className="flex items-center gap-2 py-2.5">
                <span className="flex-1 leading-tight">{l.name}<br /><span className="text-xs text-slate-500">{fmtKES(l.price)}</span></span>
                <input type="number" min="1" className="w-16 rounded-lg border px-2 py-1" value={l.qty} onChange={(e) => setLines((x) => x.map((y) => (y.productId === l.productId ? { ...y, qty: Math.max(1, Math.min(+e.target.value || 1, data.products.find((p) => p.id === l.productId).stock)) } : y)))} aria-label={`Quantity of ${l.name}`} />
                <button onClick={() => setLines((x) => x.filter((y) => y.productId !== l.productId))} className="p-1 text-slate-400 hover:text-red-500" aria-label="Remove"><LuTrash2 /></button>
              </li>
            ))}
            {!lines.length && <li className="py-6 text-center text-slate-500">Tap products to add them.</li>}
          </ul>
          <div className="mt-3 flex justify-between border-t pt-3 text-lg font-bold"><span>Total</span><span>{fmtKES(total)}</span></div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">{[methods[0], 'Cash', 'Bank', 'Invoice (pay later)'].map((m) => <button key={m} onClick={() => setMethod(m)} className={cx('rounded-xl border px-3 py-2', method === m ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-800' : 'border-slate-200')}>{m}</button>)}</div>
          <Btn className="mt-4 w-full justify-center !py-3" disabled={!lines.length} onClick={submit} data-testid="complete-sale">Complete sale</Btn>
        </Card>
      </div>
    </>
  );
}

function Customers({ data, update, interact }) {
  const { fmtKES, m, methods, ml } = useMoney(); // eslint-disable-line no-unused-vars
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ name: '', phone: '', email: '', type: 'Retail' });
  const [q, setQ] = useState('');
  const bal = (c) => data.invoices.filter((i) => i.customerId === c.id && !i.paid).reduce((a, i) => a + invTotal(i), 0);
  const spent = (c) => data.invoices.filter((i) => i.customerId === c.id).reduce((a, i) => a + invTotal(i), 0);
  const list = data.customers.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Title right={<Btn onClick={() => setAdding(true)}><LuPlus /> Add customer</Btn>}>Customers</Title>
      <input className="mb-4 w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" placeholder="Search customers" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Customer</th><th>Type</th><th>Phone</th><th className="text-right">Lifetime sales</th><th className="pr-3 text-right">Balance due</th></tr></thead>
          <tbody>{list.map((c) => <tr key={c.id} className="border-t border-slate-100"><td className="p-3 font-medium">{c.name}<br /><span className="text-xs text-slate-500">{c.email}</span></td><td>{c.type}</td><td>{c.phone}</td><td className="text-right">{fmtKES(spent(c))}</td><td className={cx('pr-3 text-right font-semibold', bal(c) > 0 && 'text-red-600')}>{fmtKES(bal(c))}</td></tr>)}</tbody>
        </table>
      </div>
      {adding && (
        <Modal title="New customer" onClose={() => setAdding(false)}>
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); update((d) => { d.customers.push({ id: `c${Date.now()}`, ...f, since: new Date().toISOString() }); return d; }); setAdding(false); setF({ name: '', phone: '', email: '', type: 'Retail' }); interact('add_customer'); }}>
            <input className="field" placeholder="Name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <input className="field" placeholder="Phone" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            <input className="field" type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            <select className="field" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}><option>Retail</option><option>Wholesale</option></select>
            <Btn className="w-full justify-center">Save customer</Btn>
          </form>
        </Modal>
      )}
    </>
  );
}

function Inventory({ data, update, canEdit, interact }) {
  const { fmtKES, m, methods, ml } = useMoney(); // eslint-disable-line no-unused-vars
  const value = data.products.reduce((a, p) => a + p.stock * p.cost, 0);
  const adjust = (id, delta) => { update((d) => { const p = d.products.find((x) => x.id === id); p.stock = Math.max(0, p.stock + delta); return d; }); interact('adjust_stock'); };
  return (
    <>
      <Title right={<span className="text-sm text-slate-500">Stock value at cost: <b className="text-slate-800">{fmtKES(value)}</b></span>}>Inventory</Title>
      {!canEdit && <p className="mb-3 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"><LuLock /> Your role can view stock but not adjust it.</p>}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Product</th><th>Category</th><th className="text-right">Cost</th><th className="text-right">Price</th><th className="text-right">Margin</th><th className="pr-3 text-right">Stock</th></tr></thead>
          <tbody>{data.products.map((p) => (
            <tr key={p.id} className="border-t border-slate-100">
              <td className="p-3 font-medium">{p.name}<br /><span className="text-xs text-slate-500">{p.sku}</span></td><td>{p.category}</td>
              <td className="text-right">{fmtKES(p.cost)}</td><td className="text-right">{fmtKES(p.price)}</td><td className="text-right">{Math.round(((p.price - p.cost) / p.price) * 100)}%</td>
              <td className="pr-3 text-right">
                <span className="inline-flex items-center gap-2">
                  {canEdit && <button className="rounded border px-2" onClick={() => adjust(p.id, -1)} aria-label="Decrease">−</button>}
                  <b className={cx('w-10 text-center', p.stock <= p.reorder && 'text-amber-600')}>{p.stock}</b>
                  {canEdit && <button className="rounded border px-2" onClick={() => adjust(p.id, +10)} aria-label="Receive 10">+10</button>}
                </span>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}

function Invoices({ data, update, canPay, interact }) {
  const { fmtKES, m, methods, ml } = useMoney(); // eslint-disable-line no-unused-vars
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(null);
  const cust = (id) => data.customers.find((c) => c.id === id);
  const list = data.invoices.filter((i) => filter === 'All' || invStatus(i) === filter);
  const pay = (id, method) => { update((d) => { const i = d.invoices.find((x) => x.id === id); i.paid = true; i.paidAt = new Date().toISOString(); i.method = method; return d; }); interact('mark_paid'); setOpen(null); };
  return (
    <>
      <Title right={<div className="flex rounded-xl border border-slate-200 bg-white p-1 text-sm">{['All', 'Unpaid', 'Overdue', 'Paid'].map((f) => <button key={f} onClick={() => setFilter(f)} className={cx('rounded-lg px-3 py-1.5', filter === f && 'bg-emerald-600 text-white')}>{f}</button>)}</div>}>Invoices</Title>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Invoice</th><th>Customer</th><th>Date</th><th>Due</th><th className="text-right">Amount</th><th className="pr-3 text-right">Status</th></tr></thead>
          <tbody>{list.slice(0, 40).map((i) => (
            <tr key={i.id} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50" onClick={() => setOpen(i)}>
              <td className="p-3 font-medium">{i.id}</td><td>{cust(i.customerId)?.name}</td><td>{new Date(i.date).toLocaleDateString()}</td><td>{new Date(i.due).toLocaleDateString()}</td>
              <td className="text-right font-semibold">{fmtKES(invTotal(i))}</td><td className="pr-3 text-right"><StatusTag s={invStatus(i)} /></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {open && (
        <Modal title={`Invoice ${open.id}`} onClose={() => setOpen(null)} wide>
          <div className="flex flex-wrap justify-between gap-4 text-sm">
            <div><p className="font-bold">Mwangaza Supplies Ltd</p><p className="text-slate-500">{m.intl ? 'Nairobi, Kenya · Export invoice · billed in USD' : 'Industrial Area, Nairobi · PIN P05XXXXXXXX'}</p></div>
            <div className="text-right"><p>Billed to <b>{cust(open.customerId)?.name}</b></p><p className="text-slate-500">Issued {new Date(open.date).toLocaleDateString()} · Due {new Date(open.due).toLocaleDateString()}</p></div>
          </div>
          <table className="mt-5 w-full text-sm"><thead className="border-b text-left text-xs uppercase text-slate-500"><tr><th className="py-2">Item</th><th className="text-right">Qty</th><th className="text-right">Price</th><th className="text-right">Total</th></tr></thead>
            <tbody>{open.items.map((it, k) => <tr key={k} className="border-b border-slate-100"><td className="py-2">{it.name}</td><td className="text-right">{it.qty}</td><td className="text-right">{fmtKES(it.price)}</td><td className="text-right">{fmtKES(it.qty * it.price)}</td></tr>)}</tbody>
          </table>
          <div className="mt-3 flex justify-end text-lg font-bold">Total {fmtKES(invTotal(open))}</div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <span className="flex items-center gap-2"><StatusTag s={invStatus(open)} />{open.paid && <span className="text-sm text-slate-500">via {ml(open.method)} on {new Date(open.paidAt).toLocaleDateString()}</span>}</span>
            <span className="flex gap-2">
              <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm"><LuPrinter /> Print</button>
              {!open.paid && canPay && methods.map((m) => <Btn key={m} onClick={() => pay(open.id, m)} data-testid={`pay-${m}`}>Paid via {m}</Btn>)}
            </span>
          </div>
        </Modal>
      )}
    </>
  );
}

function Expenses({ data, update, interact }) {
  const { fmtKES, m, methods, ml } = useMoney(); // eslint-disable-line no-unused-vars
  const [f, setF] = useState({ category: 'Transport', amount: '', note: '' });
  const thisMonth = data.expenses.filter((e) => monthKey(e.date) === new Date().toISOString().slice(0, 7));
  return (
    <>
      <Title>Expenses</Title>
      <Card className="mb-4">
        <form className="grid gap-3 sm:grid-cols-4" onSubmit={(e) => { e.preventDefault(); update((d) => { d.expenses.unshift({ id: `e${Date.now()}`, date: new Date().toISOString(), category: f.category, amount: +f.amount, note: f.note }); return d; }); setF({ ...f, amount: '', note: '' }); interact('add_expense'); }}>
          <select className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          <input className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" type="number" min="1" required placeholder="Amount (KES)" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} />
          <input className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" placeholder="Note" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
          <Btn className="justify-center"><LuPlus /> Record expense</Btn>
        </form>
      </Card>
      <p className="mb-2 text-sm text-slate-500">This month: <b className="text-slate-800">{fmtKES(thisMonth.reduce((a, e) => a + e.amount, 0))}</b></p>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Date</th><th>Category</th><th>Note</th><th className="pr-3 text-right">Amount</th></tr></thead>
          <tbody>{data.expenses.slice(0, 30).map((e) => <tr key={e.id} className="border-t border-slate-100"><td className="p-3">{new Date(e.date).toLocaleDateString()}</td><td>{e.category}</td><td className="text-slate-500">{e.note}</td><td className="pr-3 text-right font-medium">{fmtKES(e.amount)}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}

function Reports({ data }) {
  const { fmtKES, m, methods, ml } = useMoney(); // eslint-disable-line no-unused-vars
  const monthly = useMonthly(data);
  const byCat = EXPENSE_CATEGORIES.map((c) => [c, data.expenses.filter((e) => e.category === c).reduce((a, e) => a + e.amount, 0)]).filter(([, v]) => v);
  const totalExp = byCat.reduce((a, [, v]) => a + v, 0);
  return (
    <>
      <Title right={<button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl border bg-white px-3 py-2 text-sm"><LuPrinter /> Export / print</button>}>Reports</Title>
      <Card>
        <p className="font-semibold">Profit & loss — last 6 months</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b text-right text-xs uppercase text-slate-500"><th className="py-2 text-left">Line</th>{monthly.map((x) => <th key={x.m}>{monthLabel(x.m)}</th>)}</tr></thead>
            <tbody className="text-right">
              {[['Revenue', 'revenue'], ['Cost of goods', 'cogs'], ['Operating expenses', 'expenses'], ['Net profit', 'profit']].map(([l, k]) => (
                <tr key={k} className={cx('border-b border-slate-100', k === 'profit' && 'font-bold')}><td className="py-2.5 text-left">{l}</td>{monthly.map((x) => <td key={x.m} className={cx(k === 'profit' && (x.profit >= 0 ? 'text-emerald-700' : 'text-red-600'))}>{fmtKES(x[k])}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card>
          <p className="font-semibold">Expenses by category</p>
          <div className="mt-4 flex h-4 overflow-hidden rounded-full">{byCat.map(([c, v], i) => <div key={c} style={{ width: `${(v / totalExp) * 100}%`, background: `hsl(${150 + i * 28} 55% ${40 + i * 5}%)` }} title={c} />)}</div>
          <ul className="mt-4 space-y-2 text-sm">{byCat.map(([c, v], i) => <li key={c} className="flex items-center justify-between"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: `hsl(${150 + i * 28} 55% ${40 + i * 5}%)` }} />{c}</span><b>{fmtKES(v)} · {Math.round((v / totalExp) * 100)}%</b></li>)}</ul>
        </Card>
        <Card>
          <p className="font-semibold">Payment methods (paid invoices)</p>
          <ul className="mt-4 space-y-3 text-sm">
            {methods.map((mm) => { const v = data.invoices.filter((i) => i.paid && ml(i.method) === mm).reduce((a, i) => a + invTotal(i), 0); const all = data.invoices.filter((i) => i.paid).reduce((a, i) => a + invTotal(i), 0) || 1; return <li key={mm}><div className="flex justify-between"><span>{mm}</span><b>{fmtKES(v)}</b></div><div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${(v / all) * 100}%` }} /></div></li>; })}
          </ul>
        </Card>
      </div>
    </>
  );
}

function UsersRoles({ role, setRole }) {
  const perms = ['dashboard', 'sales', 'customers', 'inventory', 'edit_inventory', 'invoices', 'record_payment', 'expenses', 'reports', 'users'];
  return (
    <>
      <Title>Users & roles</Title>
      <Card className="mb-4">
        <ul className="divide-y text-sm">
          {[['Wanjiru Mwangi', 'Owner'], ['Daniel Ouma', 'Manager'], ['Faith Chebet', 'Cashier'], ['Moses Kariuki', 'Accountant']].map(([n, r]) => (
            <li key={n} className="flex items-center justify-between py-3"><span className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-100 font-semibold text-emerald-800">{n.split(' ').map((x) => x[0]).join('')}</span><b>{n}</b></span><span className="flex items-center gap-3"><span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs">{r}</span><button onClick={() => setRole(r)} className="text-xs font-semibold text-emerald-700 underline">View as</button></span></li>
          ))}
        </ul>
      </Card>
      <Card>
        <p className="font-semibold">Permission matrix</p>
        <p className="mt-1 text-sm text-slate-500">You are viewing as <b>{role}</b>. In a live system permissions are enforced on the server for every request.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm"><thead><tr className="border-b text-xs uppercase text-slate-500"><th className="py-2 text-left">Permission</th>{Object.keys(ROLES).map((r) => <th key={r}>{r}</th>)}</tr></thead>
            <tbody>{perms.map((p) => <tr key={p} className="border-b border-slate-100"><td className="py-2 capitalize">{p.replace('_', ' ')}</td>{Object.keys(ROLES).map((r) => <td key={r} className="text-center">{ROLES[r].can.includes(p) ? '✓' : <span className="text-slate-300">—</span>}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

function Modal({ title, children, onClose, wide }) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <div className={cx('max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-6', wide ? 'max-w-2xl' : 'max-w-md')} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2><button onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100" aria-label="Close"><LuX /></button></div>
        {children}
      </div>
    </div>
  );
}
