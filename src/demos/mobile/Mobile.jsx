import { useEffect, useRef, useState } from 'react';
import {
  LuHouse, LuReceipt, LuGift, LuShoppingBag, LuUser, LuBell, LuSend, LuSmartphone, LuFileText, LuEye, LuEyeOff, LuArrowUpRight, LuArrowDownLeft,
  LuChevronLeft, LuCircleCheck, LuDelete, LuTerminal, LuX, LuWifi, LuSignal, LuBatteryFull, LuFingerprint, LuStar, LuTicket, LuCoffee, LuFuel, LuPlane, LuQrCode,
} from 'react-icons/lu';
import { useStored, cx } from '../../lib/hooks.js';
import { DEMO_RATE } from '../money.js';
import { demoKey, useDemo } from '../DemoRunner.jsx';

// "Nuru Wallet" — a fictional fintech/rewards app concept presented as an interactive prototype.
const K = (k) => demoKey('mobile', k);
const CONTACTS_KE = [['Mama Njeri', '0722 *** 114'], ['Otieno Brian', '0711 *** 902'], ['Akinyi Grace', '0733 *** 156'], ['Kipchoge Sam', '0790 *** 233']];
const CONTACTS_INTL = [['Mama Njeri (Kenya)', '+254 722 *** 114'], ['Sarah Lee', '+1 (415) ***-0142'], ['Tom Becker', '+44 7700 ***902'], ['Priya Shah', '+1 (647) ***-0156']];
// Local vs international wording for the same wallet features (stored data stays in a KES base).
const INTL_TITLES = { 'Java House': 'Blue Bottle Coffee', 'KPLC Tokens': 'Electricity bill', Airtime: 'Mobile top-up', 'Salary — Acme Ltd': 'Salary — Acme Inc.' };
function useW() {
  const { money: m } = useDemo();
  return {
    m,
    fmt: (kes) => m.k(kes),
    title: (t) => (m.intl ? INTL_TITLES[t] || t : t),
    toBase: (display) => (m.intl ? Math.round(display * DEMO_RATE) : display),
    contacts: m.intl ? CONTACTS_INTL : CONTACTS_KE,
    phone: m.intl ? '+1 (212) ***-0678' : '0712 *** 678',
  };
}
const now = Date.now();
const seed = () => ({
  balance: 18450, points: 2340, hidden: false, user: { name: 'Wanjiru Kamau', phone: '0712 *** 678', tier: 'Gold' },
  settings: { biometric: true, push: true, marketing: false },
  txs: [
    { id: 'x1', type: 'in', title: 'Salary — Acme Ltd', amount: 45000, at: new Date(now - 2 * 864e5).toISOString(), cat: 'Income' },
    { id: 'x2', type: 'out', title: 'Java House', amount: 860, at: new Date(now - 864e5).toISOString(), cat: 'Food' },
    { id: 'x3', type: 'out', title: 'KPLC Tokens', amount: 1500, at: new Date(now - 3 * 864e5).toISOString(), cat: 'Bills' },
    { id: 'x4', type: 'out', title: 'Sent to Mama Njeri', amount: 3000, at: new Date(now - 4 * 864e5).toISOString(), cat: 'Transfer' },
    { id: 'x5', type: 'out', title: 'Airtime', amount: 200, at: new Date(now - 5 * 864e5).toISOString(), cat: 'Airtime' },
    { id: 'x6', type: 'in', title: 'Received from Otieno Brian', amount: 2500, at: new Date(now - 6 * 864e5).toISOString(), cat: 'Transfer' },
  ],
  notes: [
    { id: 'n1', title: 'You earned 45 points', body: 'From your Java House purchase.', at: new Date(now - 864e5).toISOString(), read: false },
    { id: 'n2', title: 'Gold tier unlocked ✨', body: 'Enjoy 1.5× points on every purchase.', at: new Date(now - 3 * 864e5).toISOString(), read: false },
  ],
  vouchers: [],
});
const REWARDS = [
  { id: 'r1', name: 'Coffee voucher', pts: 400, icon: LuCoffee }, { id: 'r2', name: (f) => `${f(200)} mobile top-up`, pts: 600, icon: LuSmartphone },
  { id: 'r3', name: (f) => `Fuel ${f(500)}`, pts: 1400, icon: LuFuel }, { id: 'r4', name: 'Cinema ticket', pts: 1800, icon: LuTicket }, { id: 'r5', name: 'Flight discount 10%', pts: 5000, icon: LuPlane },
];
const SHOP = [{ id: 's1', name: 'Data bundle 5GB', price: 500 }, { id: 's2', name: 'Netflix 1 month', price: 1100 }, { id: 's3', name: (f) => `Ride credit ${f(1000)}`, price: 1000 }, { id: 's4', name: 'Supermarket voucher', price: 2000 }];

export default function Mobile() {
  const { interact } = useDemo();
  const [st, setSt] = useStored(K('state'), seed);
  const [locked, setLocked] = useState(true);
  const [screen, setScreen] = useState('home');
  const [flow, setFlow] = useState(null);
  const [logs, setLogs] = useState([]);
  const [inspector, setInspector] = useState(false);
  const mut = (fn) => setSt((s) => { const c = structuredClone(s); fn(c); return c; });

  const call = (method, path, req, res, status = 200) => {
    const ms = 40 + Math.round(Math.random() * 160);
    setLogs((l) => [{ id: Math.random(), method, path, status, ms, req, res, at: new Date().toLocaleTimeString() }, ...l].slice(0, 30));
  };
  const go = (s) => {
    setScreen(s); interact(`screen_${s}`);
    if (s === 'txs') call('GET', '/v1/transactions?limit=20', null, { items: st.txs.length, next_cursor: null });
    if (s === 'rewards') call('GET', '/v1/rewards/catalog', null, { points: st.points, items: REWARDS.length });
    if (s === 'alerts') call('GET', '/v1/notifications', null, { unread: st.notes.filter((n) => !n.read).length });
    if (s === 'shop') call('GET', '/v1/shop/products', null, { items: SHOP.length });
  };
  const unread = st.notes.filter((n) => !n.read).length;

  const phone = (
    <div className="relative mx-auto h-[calc(100dvh-48px)] sm:h-[min(760px,calc(100dvh-104px))] w-full max-w-[390px] overflow-hidden bg-[#0B1220] text-white sm:rounded-[44px] sm:border-[10px] sm:border-black sm:shadow-2xl">
      <div className="flex items-center justify-between px-6 pb-1 pt-3 text-[11px] font-semibold"><span>9:41</span><span className="flex items-center gap-1"><LuSignal className="h-3 w-3" /><LuWifi className="h-3 w-3" /><LuBatteryFull className="h-4 w-4" /></span></div>
      {locked ? <Unlock onUnlock={() => { setLocked(false); call('POST', '/v1/auth/pin', { device_id: 'dev_demo_01', pin: '••••' }, { access_token: 'eyJhbGciOi…demo', expires_in: 900 }); interact('unlock'); }} name={st.user.name} biometric={st.settings.biometric} /> : (
        <>
          <div className="h-[calc(100%-96px)] overflow-y-auto pb-6">
            {screen === 'home' && <Home st={st} mut={mut} go={go} setFlow={setFlow} unread={unread} call={call} />}
            {screen === 'txs' && <Txs st={st} />}
            {screen === 'rewards' && <Rewards st={st} mut={mut} call={call} interact={interact} />}
            {screen === 'shop' && <Shop st={st} mut={mut} call={call} interact={interact} />}
            {screen === 'profile' && <Profile st={st} mut={mut} call={call} onLock={() => setLocked(true)} />}
            {screen === 'alerts' && <Alerts st={st} mut={mut} back={() => go('home')} />}
          </div>
          <nav className="absolute inset-x-0 bottom-0 flex h-[76px] items-start justify-around border-t border-white/10 bg-[#0B1220]/95 px-2 pt-2 backdrop-blur">
            {[['home', 'Home', LuHouse], ['txs', 'Activity', LuReceipt], ['rewards', 'Rewards', LuGift], ['shop', 'Shop', LuShoppingBag], ['profile', 'Me', LuUser]].map(([k, l, I]) => (
              <button key={k} onClick={() => go(k)} className={cx('flex w-16 flex-col items-center gap-1 text-[10px]', screen === k ? 'text-cyan' : 'text-white/50')} data-testid={`tab-${k}`}><I className="h-5 w-5" />{l}</button>
            ))}
          </nav>
          {flow && <Flow kind={flow} st={st} mut={mut} call={call} interact={interact} onClose={() => setFlow(null)} />}
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-[calc(100dvh-48px)] bg-gradient-to-br from-slate-100 to-cyan-50 sm:py-4">
      <div className="mx-auto flex max-w-6xl items-start justify-center gap-8 px-0 sm:px-4">
        <div className="w-full sm:w-auto">{phone}</div>
        <aside className="hidden w-[420px] shrink-0 lg:block"><FeatureNotes /><Inspector logs={logs} /></aside>
      </div>
      <button onClick={() => setInspector(true)} className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-midnight px-4 py-3 text-sm font-semibold text-white shadow-xl lg:hidden"><LuTerminal /> API ({logs.length})</button>
      {inspector && <div className="fixed inset-0 z-[60] bg-black/50 p-3 lg:hidden" onClick={() => setInspector(false)}><div className="mx-auto mt-10 max-w-md" onClick={(e) => e.stopPropagation()}><button onClick={() => setInspector(false)} className="mb-2 ml-auto flex items-center gap-1 text-sm text-white"><LuX /> Close</button><Inspector logs={logs} /></div></div>}
    </div>
  );
}

function FeatureNotes() {
  return (
    <div className="mb-4 rounded-2xl bg-white p-4 text-sm text-slate-600 shadow-sm">
      <p className="font-display font-semibold text-slate-900">Nuru Wallet — Android app concept</p>
      <p className="mt-1">Interactive prototype of a native app: secure PIN unlock, wallet, transfers, rewards, shop and notifications. Demo PIN <b>1234</b>.</p>
    </div>
  );
}

function Inspector({ logs }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0A0F1A] p-4 font-mono text-[11px] text-slate-300 shadow-xl">
      <p className="flex items-center gap-2 font-sans text-sm font-semibold text-white"><LuTerminal className="text-cyan" /> API inspector</p>
      <p className="mt-1 font-sans text-xs text-slate-400">Requests the app would make to its backend (simulated). Auth via short-lived bearer tokens; writes carry an Idempotency-Key.</p>
      <div className="mt-3 max-h-[calc(100dvh-300px)] space-y-2 overflow-y-auto">
        {logs.length === 0 && <p className="py-8 text-center font-sans text-slate-500">Unlock the app to see API calls.</p>}
        {logs.map((l) => (
          <details key={l.id} className="rounded-lg bg-white/5 p-2" open={logs[0] === l}>
            <summary className="flex cursor-pointer items-center gap-2"><span className={cx('rounded px-1.5 font-bold', l.method === 'GET' ? 'bg-sky-500/20 text-sky-300' : 'bg-emerald-500/20 text-emerald-300')}>{l.method}</span><span className="flex-1 truncate text-white">{l.path}</span><span className="text-emerald-400">{l.status}</span><span className="text-slate-500">{l.ms}ms</span></summary>
            {l.req && <pre className="mt-2 whitespace-pre-wrap break-all text-slate-400">→ {JSON.stringify(l.req, null, 1)}</pre>}
            <pre className="mt-1 whitespace-pre-wrap break-all text-cyan/80">← {JSON.stringify(l.res, null, 1)}</pre>
          </details>
        ))}
      </div>
    </div>
  );
}

function PinPad({ onDone, label = 'Enter PIN', hint }) {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { if (pin.length === 4) { if (pin === '1234') onDone(); else { setErr('Wrong PIN — demo PIN is 1234'); setTimeout(() => setPin(''), 300); } } }, [pin]); // eslint-disable-line
  return (
    <div className="flex flex-col items-center">
      <p className="text-sm text-white/70">{label}</p>
      <div className="my-5 flex gap-4">{[0, 1, 2, 3].map((i) => <span key={i} className={cx('h-3.5 w-3.5 rounded-full border-2 border-cyan', pin.length > i && 'bg-cyan')} />)}</div>
      {err ? <p className="mb-2 text-xs text-red-400">{err}</p> : hint && <p className="mb-2 text-xs text-white/40">{hint}</p>}
      <div className="grid grid-cols-3 gap-3">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k) => k === '' ? <span key="e" /> : (
          <button key={k} onClick={() => { setErr(''); setPin((p) => (k === 'del' ? p.slice(0, -1) : (p + k).slice(0, 4))); }} className="grid h-16 w-16 place-items-center rounded-full bg-white/5 text-xl font-semibold active:bg-white/15" data-testid={`pin-${k}`}>{k === 'del' ? <LuDelete /> : k}</button>
        ))}
      </div>
    </div>
  );
}

function Unlock({ onUnlock, name, biometric }) {
  return (
    <div className="flex h-[calc(100%-24px)] flex-col items-center justify-center bg-gradient-to-b from-[#0B1220] to-[#0E2440] px-6">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-cyan to-electric text-2xl font-bold text-midnight">N</span>
      <p className="mt-4 font-display text-xl font-bold">Welcome back, {name.split(' ')[0]}</p>
      <div className="mt-8"><PinPad onDone={onUnlock} hint="Demo PIN: 1234" /></div>
      {biometric && <button onClick={onUnlock} className="mt-6 flex items-center gap-2 text-sm text-cyan"><LuFingerprint className="h-5 w-5" /> Use fingerprint</button>}
    </div>
  );
}

function Home({ st, mut, go, setFlow, unread, call }) {
  const { m, fmt, phone } = useW();
  return (
    <div className="px-5">
      <div className="flex items-center justify-between pt-3">
        <div><p className="text-xs text-white/50">{m.intl ? 'Hello,' : 'Habari,'}</p><p className="font-display text-lg font-bold">{st.user.name.split(' ')[0]} 👋</p></div>
        <button onClick={() => go('alerts')} className="relative grid h-10 w-10 place-items-center rounded-full bg-white/5" aria-label="Notifications"><LuBell />{unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-red-500 text-[10px] font-bold">{unread}</span>}</button>
      </div>
      <div className="mt-4 rounded-3xl bg-gradient-to-br from-electric via-sky-500 to-cyan p-5 text-midnight">
        <div className="flex items-center justify-between text-sm font-medium"><span>Wallet balance</span><button onClick={() => { mut((s) => { s.hidden = !s.hidden; }); }} aria-label="Toggle balance">{st.hidden ? <LuEyeOff /> : <LuEye />}</button></div>
        <p className="mt-1 font-display text-3xl font-bold" data-testid="balance">{st.hidden ? `${m.currency} ••••••` : fmt(st.balance)}</p>
        <div className="mt-4 flex items-center justify-between text-xs"><span className="rounded-full bg-midnight/15 px-2.5 py-1 font-semibold">★ {st.points.toLocaleString()} pts · {st.user.tier}</span><span>{phone}</span></div>
      </div>
      <div className="mt-5 grid grid-cols-4 gap-2 text-center text-[11px]">
        {[['send', 'Send', LuSend], ['airtime', m.intl ? 'Top-up' : 'Airtime', LuSmartphone], ['bill', 'Pay bill', LuFileText], ['scan', 'Scan', LuQrCode]].map(([k, l, I]) => (
          <button key={k} onClick={() => { setFlow(k); call('GET', `/v1/${k === 'send' ? 'contacts' : k === 'bill' ? 'billers' : k}`, null, { ok: true }); }} className="flex flex-col items-center gap-1.5" data-testid={`action-${k}`}><span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-cyan"><I className="h-5 w-5" /></span>{l}</button>
        ))}
      </div>
      <div className="mt-6 flex items-center justify-between"><p className="font-semibold">Recent activity</p><button onClick={() => go('txs')} className="text-xs text-cyan">See all</button></div>
      <ul className="mt-2">{st.txs.slice(0, 4).map((t) => <TxRow key={t.id} t={t} />)}</ul>
    </div>
  );
}

function TxRow({ t }) {
  const { m, fmt, title } = useW();
  return (
    <li className="flex items-center gap-3 border-b border-white/5 py-3">
      <span className={cx('grid h-10 w-10 place-items-center rounded-full', t.type === 'in' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/5 text-white/70')}>{t.type === 'in' ? <LuArrowDownLeft /> : <LuArrowUpRight />}</span>
      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{title(t.title)}</span><span className="text-[11px] text-white/40">{m.intl && t.cat === 'Airtime' ? 'Top-up' : t.cat} · {new Date(t.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></span>
      <span className={cx('text-sm font-semibold', t.type === 'in' ? 'text-emerald-400' : '')}>{t.type === 'in' ? '+' : '−'}{fmt(t.amount).replace('KES ', '')}</span>
    </li>
  );
}

function Txs({ st }) {
  const { fmt } = useW();
  const [f, setF] = useState('all');
  const list = st.txs.filter((t) => f === 'all' || t.type === f);
  const out = st.txs.filter((t) => t.type === 'out').reduce((a, t) => a + t.amount, 0);
  return (
    <div className="px-5 pt-3">
      <h2 className="font-display text-xl font-bold">Activity</h2>
      <div className="mt-3 rounded-2xl bg-white/5 p-4"><p className="text-xs text-white/50">Spent recently</p><p className="font-display text-2xl font-bold">{fmt(out)}</p></div>
      <div className="mt-4 flex gap-2 text-xs">{[['all', 'All'], ['in', 'Money in'], ['out', 'Money out']].map(([k, l]) => <button key={k} onClick={() => setF(k)} className={cx('rounded-full px-3 py-1.5', f === k ? 'bg-cyan text-midnight' : 'bg-white/5')}>{l}</button>)}</div>
      <ul className="mt-2">{list.map((t) => <TxRow key={t.id} t={t} />)}</ul>
    </div>
  );
}

function Rewards({ st, mut, call, interact }) {
  const { fmt } = useW();
  const nm = (r) => (typeof r.name === 'function' ? r.name(fmt) : r.name);
  const [msg, setMsg] = useState('');
  const redeem = (r) => {
    if (st.points < r.pts) return;
    const code = 'NURU-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    mut((s) => { s.points -= r.pts; s.vouchers.unshift({ name: nm(r), code, at: new Date().toISOString() }); s.notes.unshift({ id: `n${Date.now()}`, title: `${nm(r)} redeemed`, body: `Voucher code ${code}`, at: new Date().toISOString(), read: false }); });
    call('POST', '/v1/rewards/redeem', { reward_id: r.id, idempotency_key: 'idem_' + Date.now() }, { voucher_code: code, points_remaining: st.points - r.pts }, 201);
    setMsg(`Redeemed! Code ${code}`); interact('redeem_reward');
  };
  return (
    <div className="px-5 pt-3">
      <h2 className="font-display text-xl font-bold">Rewards</h2>
      <div className="mt-3 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-5 text-midnight"><p className="text-xs font-semibold">Your points</p><p className="font-display text-3xl font-bold">{st.points.toLocaleString()}</p><p className="mt-1 flex items-center gap-1 text-xs"><LuStar className="h-3 w-3" /> {st.user.tier} tier · 1.5× points</p></div>
      {msg && <p className="mt-3 rounded-xl bg-emerald-500/15 p-3 text-xs text-emerald-300">{msg}</p>}
      <ul className="mt-4 space-y-2">
        {REWARDS.map((r) => { const I = r.icon; return (
          <li key={r.id} className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400/15 text-amber-300"><I /></span>
            <span className="flex-1"><b className="block text-sm">{nm(r)}</b><span className="text-[11px] text-white/50">{r.pts.toLocaleString()} pts</span></span>
            <button disabled={st.points < r.pts} onClick={() => redeem(r)} className="rounded-full bg-cyan px-3 py-1.5 text-xs font-semibold text-midnight disabled:bg-white/10 disabled:text-white/30" data-testid="redeem">Redeem</button>
          </li>
        ); })}
      </ul>
      {st.vouchers.length > 0 && <><p className="mt-5 text-sm font-semibold">My vouchers</p><ul className="mt-2 space-y-1 text-xs">{st.vouchers.map((v) => <li key={v.code} className="flex justify-between rounded-lg bg-white/5 px-3 py-2"><span>{v.name}</span><span className="font-mono text-cyan">{v.code}</span></li>)}</ul></>}
    </div>
  );
}

function Shop({ st, mut, call, interact }) {
  const { fmt } = useW();
  const nm = (p) => (typeof p.name === 'function' ? p.name(fmt) : p.name);
  const [bought, setBought] = useState('');
  const buy = (p) => {
    if (st.balance < p.price) return;
    mut((s) => { s.balance -= p.price; s.points += Math.round(p.price / 20); s.txs.unshift({ id: `x${Date.now()}`, type: 'out', title: nm(p), amount: p.price, at: new Date().toISOString(), cat: 'Shopping' }); });
    call('POST', '/v1/shop/orders', { product_id: p.id, payment: 'wallet', idempotency_key: 'idem_' + Date.now() }, { order_id: 'ord_' + Date.now().toString(36), status: 'completed', points_earned: Math.round(p.price / 20) }, 201);
    setBought(nm(p)); interact('shop_purchase');
  };
  return (
    <div className="px-5 pt-3">
      <h2 className="font-display text-xl font-bold">Shop</h2>
      <p className="text-xs text-white/50">Pay from your wallet and earn points.</p>
      {bought && <p className="mt-3 rounded-xl bg-emerald-500/15 p-3 text-xs text-emerald-300">{bought} purchased ✓</p>}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {SHOP.map((p, i) => (
          <div key={p.id} className="rounded-2xl bg-white/5 p-3">
            <div className="grid aspect-square place-items-center rounded-xl text-2xl font-bold" style={{ background: `linear-gradient(135deg, hsl(${190 + i * 40} 80% 45%), hsl(${220 + i * 40} 70% 30%))` }}>{nm(p)[0]}</div>
            <p className="mt-2 text-xs font-medium leading-tight">{nm(p)}</p>
            <div className="mt-2 flex items-center justify-between"><b className="text-sm">{fmt(p.price)}</b><button onClick={() => buy(p)} className="rounded-full bg-cyan px-2.5 py-1 text-[11px] font-semibold text-midnight">Buy</button></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Profile({ st, mut, call, onLock }) {
  const { phone } = useW();
  const toggle = (k) => { mut((s) => { s.settings[k] = !s.settings[k]; }); call('PATCH', '/v1/me/settings', { [k]: !st.settings[k] }, { ok: true }); };
  return (
    <div className="px-5 pt-3">
      <div className="flex flex-col items-center py-4"><span className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-cyan to-electric font-display text-2xl font-bold text-midnight">WK</span><p className="mt-3 font-display text-lg font-bold">{st.user.name}</p><p className="text-xs text-white/50">{phone} · {st.user.tier} member</p></div>
      <ul className="divide-y divide-white/5 rounded-2xl bg-white/5">
        {[['biometric', 'Fingerprint unlock'], ['push', 'Push notifications'], ['marketing', 'Offers & promotions']].map(([k, l]) => (
          <li key={k} className="flex items-center justify-between px-4 py-3.5 text-sm"><span>{l}</span><button onClick={() => toggle(k)} className={cx('relative h-6 w-11 rounded-full transition', st.settings[k] ? 'bg-cyan' : 'bg-white/20')} role="switch" aria-checked={st.settings[k]} aria-label={l}><span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white transition', st.settings[k] ? 'left-[22px]' : 'left-0.5')} /></button></li>
        ))}
      </ul>
      <button onClick={onLock} className="mt-4 w-full rounded-2xl bg-white/5 py-3 text-sm text-red-300">Lock app</button>
    </div>
  );
}

function Alerts({ st, mut, back }) {
  useEffect(() => { const t = setTimeout(() => mut((s) => { s.notes.forEach((n) => { n.read = true; }); }), 1200); return () => clearTimeout(t); }, []); // eslint-disable-line
  return (
    <div className="px-5 pt-3">
      <button onClick={back} className="flex items-center gap-1 text-sm text-white/60"><LuChevronLeft /> Back</button>
      <h2 className="mt-2 font-display text-xl font-bold">Notifications</h2>
      <ul className="mt-3 space-y-2">{st.notes.map((n) => <li key={n.id} className={cx('rounded-2xl p-3', n.read ? 'bg-white/5' : 'bg-cyan/10 ring-1 ring-cyan/30')}><b className="text-sm">{n.title}</b><p className="text-xs text-white/60">{n.body}</p><p className="mt-1 text-[10px] text-white/40">{new Date(n.at).toLocaleString()}</p></li>)}</ul>
    </div>
  );
}

function Flow({ kind, st, mut, call, interact, onClose }) {
  const { m, fmt, toBase, contacts, phone } = useW();
  const [step, setStep] = useState(kind === 'send' || kind === 'scan' ? 0 : 1);
  const [to, setTo] = useState(kind === 'airtime' ? ['My number', phone] : kind === 'bill' ? (m.intl ? ['City Power & Light', 'Account **** 4488'] : ['KPLC Prepaid', 'Meter 1423 **** 88']) : null);
  const [amount, setAmount] = useState(kind === 'airtime' ? (m.intl ? '10' : '100') : '');
  const amountRef = useRef(null);
  const title = { send: 'Send money', airtime: m.intl ? 'Mobile top-up' : 'Buy airtime', bill: 'Pay bill', scan: 'Scan to pay' }[kind];
  // Amounts are typed in the market's currency and stored in the wallet's KES base.
  const base = toBase(Number(amount) || 0);
  const fee = kind === 'send' ? (m.intl ? Math.round(base * 0.01) : base > 100 ? 13 : 0) : 0;
  const pts = Math.round(base / 50);
  const confirm = () => {
    const label = kind === 'send' ? `Sent to ${to[0]}` : kind === 'airtime' ? 'Airtime' : kind === 'bill' ? to[0] : 'Merchant payment';
    mut((s) => {
      s.balance -= base + fee; s.points += pts;
      s.txs.unshift({ id: `x${Date.now()}`, type: 'out', title: label, amount: base + fee, at: new Date().toISOString(), cat: kind === 'send' ? 'Transfer' : kind === 'airtime' ? 'Airtime' : 'Bills' });
      s.notes.unshift({ id: `n${Date.now()}`, title: `${fmt(base)} ${kind === 'send' ? 'sent' : 'paid'}`, body: `${label}. You earned ${pts} points.`, at: new Date().toISOString(), read: false });
    });
    call('POST', kind === 'send' ? '/v1/transfers' : kind === 'airtime' ? '/v1/topups' : '/v1/payments', { to: to?.[1] || 'merchant_qr', amount: m.unit(base), currency: m.currency, idempotency_key: 'idem_' + Date.now(), pin_verified: true }, { id: 'txn_' + Date.now().toString(36), status: 'completed', fee: m.unit(fee), balance: m.unit(st.balance - base - fee) }, 201);
    interact(`complete_${kind}`); setStep(3);
  };
  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-[#0B1220] px-5 pt-10">
      <div className="flex items-center justify-between"><button onClick={step === 3 || step === 0 || (step === 1 && kind !== 'send' && kind !== 'scan') ? onClose : () => setStep(step - 1)} className="flex items-center gap-1 text-sm text-white/60"><LuChevronLeft /> {step === 3 ? 'Done' : 'Back'}</button><p className="font-semibold">{title}</p><span className="w-12" /></div>
      {kind === 'scan' && step === 0 && (
        <div className="mt-8 text-center">
          <div className="mx-auto grid aspect-square w-56 place-items-center rounded-3xl border-2 border-dashed border-cyan/50"><LuQrCode className="h-20 w-20 text-cyan/60" /></div>
          <p className="mt-4 text-sm text-white/60">Camera preview (simulated)</p>
          <button onClick={() => { setTo(m.intl ? ['Corner Café', 'Merchant #552901'] : ['Kahawa Café', 'Till 552 901']); setAmount(m.intl ? '12' : '450'); setStep(1); }} className="mt-6 rounded-full bg-cyan px-6 py-3 text-sm font-semibold text-midnight">Simulate scan</button>
        </div>
      )}
      {kind === 'send' && step === 0 && (
        <ul className="mt-6 space-y-2">{contacts.map((c) => <li key={c[0]}><button onClick={() => { setTo(c); setStep(1); setTimeout(() => amountRef.current?.focus(), 50); }} className="flex w-full items-center gap-3 rounded-2xl bg-white/5 p-3 text-left" data-testid="contact"><span className="grid h-10 w-10 place-items-center rounded-full bg-cyan/15 font-semibold text-cyan">{c[0][0]}</span><span><b className="block text-sm">{c[0]}</b><span className="text-xs text-white/50">{c[1]}</span></span></button></li>)}</ul>
      )}
      {step === 1 && (
        <div className="mt-6">
          <p className="text-center text-sm text-white/60">To <b className="text-white">{to?.[0]}</b> · {to?.[1]}</p>
          <div className="mt-6 flex items-center justify-center gap-2 font-display text-4xl font-bold"><span className="text-xl text-white/50">{m.currency}</span><input ref={amountRef} inputMode="numeric" className="w-48 bg-transparent text-center focus:outline-none" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="0" aria-label="Amount" data-testid="amount" /></div>
          {kind === 'airtime' && <div className="mt-4 flex justify-center gap-2">{(m.intl ? ['5', '10', '20', '50'] : ['50', '100', '250', '500']).map((a) => <button key={a} onClick={() => setAmount(a)} className={cx('rounded-full px-3 py-1.5 text-xs', amount === a ? 'bg-cyan text-midnight' : 'bg-white/5')}>{a}</button>)}</div>}
          <p className="mt-4 text-center text-xs text-white/40">Balance {fmt(st.balance)}{fee ? ` · fee ${fmt(fee)}` : ''}</p>
          <button disabled={!Number(amount) || base + fee > st.balance} onClick={() => setStep(2)} className="mt-8 w-full rounded-2xl bg-cyan py-4 font-semibold text-midnight disabled:bg-white/10 disabled:text-white/30" data-testid="continue">Continue</button>
        </div>
      )}
      {step === 2 && <div className="mt-8"><p className="mb-4 text-center text-sm">Confirm <b>{fmt(base)}</b> to {to?.[0]}</p><PinPad onDone={confirm} label="Enter your PIN to confirm" hint="Demo PIN: 1234" /></div>}
      {step === 3 && (
        <div className="mt-16 flex flex-col items-center text-center">
          <LuCircleCheck className="h-20 w-20 text-emerald-400" />
          <p className="mt-4 font-display text-2xl font-bold">Success</p>
          <p className="mt-1 text-sm text-white/60">{fmt(base)} to {to?.[0]}. +{pts} points</p>
          <button onClick={onClose} className="mt-10 w-full rounded-2xl bg-white/10 py-4 font-semibold" data-testid="done">Done</button>
        </div>
      )}
    </div>
  );
}
