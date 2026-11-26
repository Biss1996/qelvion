import { useCallback, useEffect, useState } from 'react';
import {
  LuLayoutDashboard, LuInbox, LuChartColumn, LuActivity, LuWallet, LuShieldCheck, LuUsers, LuSettings, LuLogOut, LuSearch,
  LuDownload, LuArrowLeft, LuMegaphone, LuFileSpreadsheet, LuFilm, LuMail, LuPhone, LuMessageCircle, LuCalendar, LuMenu, LuX, LuExternalLink, LuLoaderCircle, LuPaperclip,
} from 'react-icons/lu';
import { api, setCsrf, download } from '../../lib/api.js';
import { adCopy } from '../../content/adcopy.js';
import { Link, NavLink, matchPath, useRouter, useNavigate } from '../../lib/router.jsx';
import { useSeo } from '../../lib/seo.js';
import { cx, fmtKES } from '../../lib/hooks.js';
import { serviceBySlug, services } from '../../content/services.js';
import { QMark } from '../../components/Logo.jsx';

const STATUSES = ['new', 'contacted', 'qualified', 'consultation_booked', 'proposal_sent', 'won', 'lost', 'spam'];
const STATUS_STYLE = { new: 'bg-sky-100 text-sky-800', contacted: 'bg-indigo-100 text-indigo-800', qualified: 'bg-violet-100 text-violet-800', consultation_booked: 'bg-amber-100 text-amber-800', proposal_sent: 'bg-orange-100 text-orange-800', won: 'bg-emerald-100 text-emerald-800', lost: 'bg-slate-200 text-slate-600', spam: 'bg-red-100 text-red-700' };
const label = (s) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const svcName = (s) => serviceBySlug[s]?.name || (s === 'not-sure' ? 'Not sure yet' : s);
const dt = (d) => (d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—');

export default function Admin() {
  useSeo({ title: 'Admin', description: 'Qelvion administration', noindex: true });
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    api('/api/admin/me').then((r) => { setCsrf(r.csrf); setUser(r.user); }).catch(() => setUser(null));
  }, []);
  if (user === undefined) return <div className="grid min-h-screen place-items-center bg-midnight"><LuLoaderCircle className="h-8 w-8 animate-spin text-cyan" /></div>;
  if (!user) return <Login onDone={(u) => setUser(u)} />;
  return <Shell user={user} onLogout={() => setUser(null)} />;
}

function Login({ onDone }) {
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const r = await api('/api/admin/login', { method: 'POST', body: f }); setCsrf(r.csrf); onDone(r.user); }
    catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-midnight bg-grid px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-white/10 bg-navy p-8 text-white shadow-2xl">
        <QMark size={44} />
        <h1 className="mt-5 text-2xl font-bold">Qelvion Admin</h1>
        <p className="mt-1 text-sm text-slate-q">Authorised administrators only.</p>
        <label className="mt-6 block text-sm text-white/80" htmlFor="ae">Email</label>
        <input id="ae" type="email" autoComplete="username" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 focus:border-cyan focus:outline-none" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <label className="mt-4 block text-sm text-white/80" htmlFor="ap">Password</label>
        <input id="ap" type="password" autoComplete="current-password" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 focus:border-cyan focus:outline-none" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        {err && <p className="mt-3 text-sm text-red-400" role="alert">{err}</p>}
        <button className="btn-primary mt-6 w-full !py-3" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" className="mt-4 block text-center text-xs text-slate-q hover:text-white">← Back to website</Link>
      </form>
    </div>
  );
}

const NAV = [
  ['/admin', 'Overview', LuLayoutDashboard], ['/admin/leads', 'Enquiries', LuInbox], ['/admin/attribution', 'Attribution', LuChartColumn], ['/admin/marketing', 'Marketing (Meta)', LuMegaphone],
  ['/admin/events', 'Tracking events', LuActivity], ['/admin/payments', 'Payments', LuWallet], ['/admin/audit', 'Audit log', LuShieldCheck],
  ['/admin/users', 'Users', LuUsers], ['/admin/settings', 'Settings', LuSettings],
];

function Shell({ user, onLogout }) {
  const { pathname } = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const logout = async () => { await api('/api/admin/logout', { method: 'POST' }).catch(() => {}); setCsrf(''); onLogout(); };
  const lead = matchPath('/admin/leads/:id', pathname);
  const canEdit = user.role !== 'viewer';
  let page;
  if (lead) page = <LeadDetail id={lead.id} canEdit={canEdit} />;
  else if (pathname.startsWith('/admin/leads')) page = <Leads />;
  else if (pathname.startsWith('/admin/attribution')) page = <Attribution />;
  else if (pathname.startsWith('/admin/marketing')) page = <Marketing canEdit={canEdit} />;
  else if (pathname.startsWith('/admin/events')) page = <Events />;
  else if (pathname.startsWith('/admin/payments')) page = <Payments canEdit={canEdit} />;
  else if (pathname.startsWith('/admin/audit')) page = <Audit />;
  else if (pathname.startsWith('/admin/users')) page = <Users me={user} />;
  else if (pathname.startsWith('/admin/settings')) page = <Settings />;
  else page = <Overview />;

  return (
    <div className="min-h-screen bg-slate-50 text-ink lg:pl-64">
      <aside className={cx('fixed inset-y-0 left-0 z-40 w-64 flex-col bg-midnight p-4 text-white transition lg:flex', open ? 'flex' : 'hidden')}>
        <Link to="/" className="flex items-center gap-2 px-2 py-2"><QMark size={28} /><span className="font-display font-bold">Qelvion <span className="text-cyan">Admin</span></span></Link>
        <nav className="mt-6 flex-1 space-y-1">
          {NAV.map(([to, l, I]) => (
            <NavLink key={to} to={to} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white" activeClassName={to === '/admin' ? (pathname === '/admin' ? '!bg-electric/20 !text-white' : '') : '!bg-electric/20 !text-white'}>
              <I className="h-4 w-4" /> {l}
            </NavLink>
          ))}
        </nav>
        <div className="rounded-xl bg-white/5 p-3 text-sm">
          <p className="font-medium">{user.name}</p><p className="truncate text-xs text-slate-q">{user.email} · {user.role}</p>
          <button onClick={logout} className="mt-3 flex items-center gap-2 text-xs text-white/70 hover:text-white"><LuLogOut /> Sign out</button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(!open)} aria-label="Menu">{open ? <LuX /> : <LuMenu />}</button>
        <span className="font-display font-semibold">Qelvion Admin</span>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-8">{page}</main>
    </div>
  );
}

function useLoad(url) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    api(url).then((data) => setState({ data, error: '', loading: false })).catch((e) => setState({ data: null, error: e.message, loading: false }));
  }, [url]);
  useEffect(load, [load]);
  return { ...state, reload: load };
}

const H1 = ({ children, right }) => <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">{children}</h1>{right}</div>;
const Box = ({ children, className = '' }) => <div className={cx('rounded-2xl border border-slate-200 bg-white p-5', className)}>{children}</div>;
const Pill = ({ s }) => <span className={cx('whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold', STATUS_STYLE[s] || 'bg-slate-100')}>{label(s)}</span>;
const Empty = ({ children }) => <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">{children}</p>;
const Loading = () => <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}</div>;

function Overview() {
  const [days, setDays] = useState(30);
  const { data, loading, error } = useLoad(`/api/admin/overview?days=${days}`);
  return (
    <>
      <H1 right={<select className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm" value={days} onChange={(e) => setDays(+e.target.value)}>{[7, 30, 90, 365].map((d) => <option key={d} value={d}>Last {d} days</option>)}</select>}>Overview</H1>
      {error && <p className="text-red-600">{error}</p>}
      {loading && !data ? <Loading /> : data && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[['Enquiries', data.totals.total], ['New (unhandled)', data.totals.new], ['Qualified+', data.totals.qualified], ['Won', data.totals.won]].map(([k, v]) => (
              <Box key={k}><p className="text-sm text-slate-500">{k}</p><p className="mt-1 font-display text-3xl font-bold">{v}</p></Box>
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
            <Box>
              <p className="font-semibold">Enquiries per day</p>
              <Bars data={data.daily.map((d) => ({ k: d.day.slice(5), v: d.count }))} />
            </Box>
            <Box>
              <p className="font-semibold">Lead sources</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {data.bySource.map((s) => <li key={s.source + s.medium} className="flex justify-between gap-3"><span className="truncate">{s.source} / {s.medium}</span><b>{s.count}</b></li>)}
                {!data.bySource.length && <li className="text-slate-500">No enquiries yet.</li>}
              </ul>
            </Box>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            <Box className="lg:col-span-2">
              <div className="flex items-center justify-between"><p className="font-semibold">Latest enquiries</p><Link to="/admin/leads" className="text-sm text-electric">View all</Link></div>
              <ul className="mt-3 divide-y divide-slate-100">
                {data.recent.map((l) => (
                  <li key={l.id}><Link to={`/admin/leads/${l.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-electric">
                    <span><b className="block">{l.name}</b><span className="text-xs text-slate-500">{svcName(l.service)} · {l.country} · {l.utm_source || 'direct'}</span></span>
                    <span className="text-right"><Pill s={l.status} /><span className="mt-1 block text-xs text-slate-400">{dt(l.created_at)}</span></span>
                  </Link></li>
                ))}
                {!data.recent.length && <Empty>No enquiries yet. Submit the contact form to see one here.</Empty>}
              </ul>
            </Box>
            <div className="space-y-5">
              <Box>
                <p className="font-semibold">Follow-ups due</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {data.followUps.map((f) => <li key={f.id}><Link to={`/admin/leads/${f.id}`} className={cx('flex justify-between gap-2 hover:text-electric', new Date(f.follow_up_at) < new Date() && 'text-red-600')}><span className="truncate">{f.name}</span><span className="whitespace-nowrap">{new Date(f.follow_up_at).toLocaleDateString()}</span></Link></li>)}
                  {!data.followUps.length && <li className="text-slate-500">Nothing scheduled.</li>}
                </ul>
              </Box>
              <Box>
                <p className="font-semibold">By service</p>
                <ul className="mt-3 space-y-2 text-sm">{data.byService.map((s) => <li key={s.service} className="flex justify-between gap-2"><span className="truncate">{svcName(s.service)}</span><b>{s.count}</b></li>)}</ul>
              </Box>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Bars({ data }) {
  const max = Math.max(1, ...data.map((d) => d.v));
  if (!data.length) return <p className="mt-6 text-sm text-slate-500">No data for this period.</p>;
  return (
    <div className="mt-5 flex h-44 items-end gap-1.5">
      {data.map((d) => (
        <div key={d.k} className="group flex flex-1 flex-col items-center gap-1">
          <span className="text-[10px] font-semibold text-slate-600 opacity-0 group-hover:opacity-100">{d.v}</span>
          <div className="w-full rounded-t-md bg-gradient-to-t from-electric to-cyan" style={{ height: `${(d.v / max) * 130 + 4}px` }} title={`${d.k}: ${d.v}`} />
          <span className="text-[10px] text-slate-400">{d.k}</span>
        </div>
      ))}
    </div>
  );
}

function Leads() {
  const navigate = useNavigate();
  const [f, setF] = useState({ status: '', q: '', service: '', page: 1 });
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const { data, loading, error } = useLoad(`/api/admin/leads?${qs}`);
  return (
    <>
      <H1 right={<a href="/api/admin/leads.csv" className="btn-outline !py-2"><LuDownload /> Export CSV</a>}>Enquiries</H1>
      <div className="mb-4 flex flex-wrap gap-2">
        <label className="relative min-w-[220px] flex-1"><LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm" placeholder="Search name, email, phone, reference" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value, page: 1 })} /></label>
        <select className="rounded-xl border border-slate-200 bg-white px-3 text-sm" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value, page: 1 })}><option value="">All (excl. spam)</option>{STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}<option value="all">Everything</option></select>
        <select className="rounded-xl border border-slate-200 bg-white px-3 text-sm" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value, page: 1 })}><option value="">All services</option>{services.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</select>
      </div>
      {error && <p className="text-red-600">{error}</p>}
      {loading && !data ? <Loading /> : data && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Contact</th><th>Service</th><th>Budget</th><th>Source</th><th>Status</th><th>Received</th></tr></thead>
            <tbody>
              {data.rows.map((l) => (
                <tr key={l.id} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50" onClick={() => navigate(`/admin/leads/${l.id}`)}>
                  <td className="p-3"><b>{l.name}</b><br /><span className="text-xs text-slate-500">{l.email} · {l.country}</span></td>
                  <td>{svcName(l.service)}</td>
                  <td className="text-xs">{l.budget || '—'}</td>
                  <td className="text-xs">{l.utm_source || '(direct)'}<br /><span className="text-slate-400">{l.utm_campaign || l.utm_medium || ''}</span></td>
                  <td><Pill s={l.status} /></td>
                  <td className="text-xs text-slate-500">{dt(l.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data.rows.length && <div className="p-6"><Empty>No enquiries match.</Empty></div>}
          <div className="flex items-center justify-between border-t border-slate-100 p-3 text-sm text-slate-500">
            <span>{data.total} total</span>
            <span className="flex gap-2"><button disabled={f.page <= 1} onClick={() => setF({ ...f, page: f.page - 1 })} className="rounded-lg border px-3 py-1 disabled:opacity-40">Prev</button><button disabled={f.page * data.pageSize >= data.total} onClick={() => setF({ ...f, page: f.page + 1 })} className="rounded-lg border px-3 py-1 disabled:opacity-40">Next</button></span>
          </div>
        </div>
      )}
    </>
  );
}

function LeadDetail({ id, canEdit }) {
  const { data, loading, error, reload } = useLoad(`/api/admin/leads/${id}`);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  if (loading && !data) return <Loading />;
  if (error) return <p className="text-red-600">{error}</p>;
  const { lead, notes, events } = data;
  const patch = async (body) => { setSaving(true); try { await api(`/api/admin/leads/${id}`, { method: 'PATCH', body }); reload(); } finally { setSaving(false); } };
  const addNote = async (e) => { e.preventDefault(); if (!note.trim()) return; await api(`/api/admin/leads/${id}/notes`, { method: 'POST', body: { body: note } }); setNote(''); reload(); };
  const wa = lead.phone.replace(/[^\d]/g, '').replace(/^0/, '254');
  const touch = (t) => t ? Object.entries(t).filter(([k, v]) => v && k !== 'ts').map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-0.5"><span className="shrink-0 text-slate-500">{k}</span><span className="min-w-0 truncate font-mono text-xs" title={String(v)}>{String(v)}</span></div>) : <span className="text-slate-400">—</span>;
  return (
    <>
      <Link to="/admin/leads" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-electric"><LuArrowLeft /> All enquiries</Link>
      <H1 right={<Pill s={lead.status} />}>{lead.name} <span className="ml-2 font-mono text-sm font-normal text-slate-400">{lead.reference}</span></H1>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Box>
            <div className="flex flex-wrap gap-2">
              <a className="btn-outline !py-2" href={`mailto:${lead.email}?subject=Your enquiry ${lead.reference}`}><LuMail /> Email</a>
              <a className="btn-outline !py-2" href={`tel:${lead.phone}`}><LuPhone /> Call</a>
              <a className="btn-outline !py-2" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><LuMessageCircle /> WhatsApp</a>
              {data.attachment && <a className="btn-outline !py-2" href={`/api/admin/leads/${id}/attachment`} target="_blank" rel="noopener noreferrer"><LuPaperclip /> Attachment</a>}
            </div>
            <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {[['Email', lead.email], ['Phone', lead.phone], ['Country', lead.country], ['Service', svcName(lead.service)], ['Budget', lead.budget || '—'], ['Prefers', lead.contact_method || '—'], ['Intent', lead.intent], ['Demo', lead.demo || '—'], ['Form', lead.form || '—'], ['Page', lead.source_page || '—'], ['Received', dt(lead.created_at)], ['Updated', dt(lead.updated_at)]].map(([k, v]) => (
                <div key={k}><dt className="text-slate-500">{k}</dt><dd className="font-medium break-words">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed whitespace-pre-wrap">{lead.description}</div>
          </Box>
          <Box>
            <p className="font-semibold">Notes</p>
            {canEdit && (
              <form onSubmit={addNote} className="mt-3 flex gap-2">
                <input className="field !py-2.5" placeholder="Add a note (call outcome, next steps…)" value={note} onChange={(e) => setNote(e.target.value)} />
                <button className="btn-primary !py-2.5">Add</button>
              </form>
            )}
            <ul className="mt-4 space-y-3">
              {notes.map((n) => <li key={n.id} className="rounded-xl bg-slate-50 p-3 text-sm"><p className="whitespace-pre-wrap">{n.body}</p><p className="mt-1 text-xs text-slate-400">{n.author} · {dt(n.created_at)}</p></li>)}
              {!notes.length && <li className="text-sm text-slate-500">No notes yet.</li>}
            </ul>
          </Box>
        </div>
        <div className="space-y-5">
          <Box>
            <p className="font-semibold">Pipeline</p>
            <label className="mt-3 block text-sm text-slate-500">Status
              <select disabled={!canEdit || saving} className="field mt-1 !py-2.5" value={lead.status} onChange={(e) => patch({ status: e.target.value })}>{STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
            </label>
            <label className="mt-3 block text-sm text-slate-500"><span className="flex items-center gap-1.5"><LuCalendar /> Follow-up</span>
              <input type="datetime-local" disabled={!canEdit} className="field mt-1 !py-2.5" defaultValue={lead.follow_up_at ? new Date(new Date(lead.follow_up_at).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''} onBlur={(e) => patch({ follow_up_at: e.target.value ? new Date(e.target.value).toISOString() : null })} />
            </label>
            <p className="mt-3 text-xs text-slate-500">Marking a lead “Qualified” or “Consultation booked” sends an offline conversion to Meta/TikTok/GA4 when configured and the visitor consented.</p>
          </Box>
          <Box>
            <p className="font-semibold">Attribution</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">First touch</p>
            <div className="mt-1 text-sm">{touch(lead.first_touch)}</div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Last touch</p>
            <div className="mt-1 text-sm">{touch(lead.last_touch)}</div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Consent</p>
            <p className="mt-1 text-sm">{lead.consent ? `analytics: ${lead.consent.analytics ? 'yes' : 'no'} · marketing: ${lead.consent.marketing ? 'yes' : 'no'}` : 'not recorded'}</p>
          </Box>
          <Box>
            <p className="font-semibold">Conversion events</p>
            <ul className="mt-3 space-y-2 text-xs">
              {events.map((e) => <li key={e.id} className="rounded-lg bg-slate-50 p-2.5"><b>{e.name}</b> <span className="text-slate-400">· {dt(e.created_at)}</span><div className="mt-1 font-mono text-[11px] text-slate-600">{Object.entries(e.forwarded || {}).map(([k, v]) => `${k}: ${typeof v === 'string' ? v : v.status}`).join(' · ')}</div></li>)}
              {!events.length && <li className="text-slate-500">None recorded.</li>}
            </ul>
          </Box>
        </div>
      </div>
    </>
  );
}

function Attribution() {
  const [model, setModel] = useState('last');
  const { data, loading } = useLoad(`/api/admin/attribution?model=${model}&days=365`);
  return (
    <>
      <H1 right={<div className="flex rounded-xl border border-slate-200 bg-white p-1 text-sm">{['last', 'first'].map((m) => <button key={m} onClick={() => setModel(m)} className={cx('rounded-lg px-3 py-1.5 capitalize', model === m && 'bg-midnight text-white')}>{m} touch</button>)}</div>}>Campaign attribution</H1>
      <p className="-mt-3 mb-5 text-sm text-slate-500">Which channels and campaigns produce enquiries — and which produce qualified leads and customers.</p>
      {loading && !data ? <Loading /> : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Source / medium</th><th>Campaign</th><th className="text-right">Leads</th><th className="text-right">Qualified</th><th className="text-right">Booked</th><th className="pr-3 text-right">Won</th><th className="pr-3 text-right">Lead→Qualified</th></tr></thead>
            <tbody>
              {data.rows.map((r, i) => (
                <tr key={i} className="border-t border-slate-100"><td className="p-3 font-medium">{r.source} / {r.medium}</td><td className="text-slate-600">{r.campaign}</td><td className="text-right">{r.leads}</td><td className="text-right">{r.qualified}</td><td className="text-right">{r.booked}</td><td className="pr-3 text-right font-semibold">{r.won}</td><td className="pr-3 text-right">{Math.round((r.qualified / r.leads) * 100)}%</td></tr>
              ))}
            </tbody>
          </table>
          {!data.rows.length && <div className="p-6"><Empty>No attributed enquiries yet. Visit the site with ?utm_source=test&utm_medium=cpc&utm_campaign=launch and submit the form.</Empty></div>}
        </div>
      )}
    </>
  );
}

function Events() {
  const { data, loading } = useLoad('/api/admin/events');
  return (
    <>
      <H1>Tracking events</H1>
      {loading && !data ? <Loading /> : (
        <>
          <div className="mb-5 grid gap-3 sm:grid-cols-4">
            {Object.entries(data.status).map(([k, v]) => <Box key={k}><p className="text-sm text-slate-500">{k === 'dryRun' ? 'Dry-run mode' : `${k.toUpperCase()} server API`}</p><p className={cx('mt-1 font-semibold', v ? 'text-emerald-600' : 'text-slate-400')}>{v ? (k === 'dryRun' ? 'On — payloads logged, not sent' : 'Configured') : (k === 'dryRun' ? 'Off' : 'Not configured')}</p></Box>)}
          </div>
          <p className="mb-3 text-sm text-slate-500">Tip: add <code className="rounded bg-slate-100 px-1">?q_debug=1</code> to any page URL to see browser events in an on-page debugger.</p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Event</th><th>Source</th><th>Page</th><th>Consent</th><th>Forwarding</th><th className="pr-3">Time</th></tr></thead>
              <tbody>
                {data.rows.map((e) => (
                  <tr key={e.id} className="border-t border-slate-100 align-top">
                    <td className="p-3"><b>{e.name}</b><br /><span className="font-mono text-[11px] text-slate-400">{e.event_id.slice(0, 13)}</span></td>
                    <td>{e.source}</td><td className="max-w-[180px] truncate text-xs">{e.page_path || '—'}</td>
                    <td className="text-xs">{e.consent ? `a:${e.consent.analytics ? '✓' : '✗'} m:${e.consent.marketing ? '✓' : '✗'}` : '—'}</td>
                    <td className="font-mono text-[11px]">{Object.entries(e.forwarded || {}).map(([k, v]) => <div key={k}>{k}: {typeof v === 'string' ? v : v.status}</div>)}</td>
                    <td className="pr-3 text-xs text-slate-500">{dt(e.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.rows.length && <div className="p-6"><Empty>No events yet. Browse the site to generate some.</Empty></div>}
          </div>
        </>
      )}
    </>
  );
}

function Payments({ canEdit }) {
  const { data, loading, reload } = useLoad('/api/admin/payments');
  const [f, setF] = useState({ amount: '', phone: '', reference: '', description: '' });
  const [msg, setMsg] = useState('');
  const request = async (e) => {
    e.preventDefault(); setMsg('');
    try { const r = await api('/api/admin/payments/request', { method: 'POST', body: { ...f, amount: Number(f.amount) } }); setMsg(`Payment prompt sent (${r.phone_masked}). Status updates when the provider calls back.`); setTimeout(reload, 6000); reload(); }
    catch (e2) { setMsg(e2.message); }
  };
  return (
    <>
      <H1>Payments</H1>
      {loading && !data ? <Loading /> : (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-4">
            <Box><p className="text-sm text-slate-500">Active provider</p><p className="mt-1 font-semibold capitalize">{data.provider}</p></Box>
            <Box><p className="text-sm text-slate-500">Live paid</p><p className="mt-1 font-semibold">{fmtKES(data.summary.paid)}</p></Box>
            <Box><p className="text-sm text-slate-500">Live pending</p><p className="mt-1 font-semibold">{data.summary.pending}</p></Box>
            <Box><p className="text-sm text-slate-500">Live failed / cancelled</p><p className="mt-1 font-semibold">{data.summary.failed}</p></Box>
          </div>
          {canEdit && (
            <Box>
              <p className="font-semibold">Request an M-Pesa payment (e.g. project deposit)</p>
              <form onSubmit={request} className="mt-3 grid gap-3 sm:grid-cols-5">
                <input className="field !py-2.5" placeholder="Amount (KES)" inputMode="numeric" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} required />
                <input className="field !py-2.5" placeholder="Phone 07…" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required />
                <input className="field !py-2.5" placeholder="Reference e.g. DEP-001" value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} required />
                <input className="field !py-2.5" placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
                <button className="btn-primary">Send STK Push</button>
              </form>
              {msg && <p className="mt-2 text-sm text-slate-600">{msg}</p>}
              <p className="mt-2 text-xs text-slate-500">Provider readiness: {Object.entries(data.providers).map(([k, v]) => `${k} ${v ? '✓' : '✗'}`).join(' · ')}. With the simulated provider, requests are recorded as demo payments.</p>
            </Box>
          )}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Reference</th><th>Amount</th><th>Phone</th><th>Status</th><th>Receipt</th><th>Provider</th><th className="pr-3">Created</th></tr></thead>
              <tbody>
                {data.rows.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100">
                    <td className="p-3"><b>{p.reference}</b><br /><span className="text-xs text-slate-400">{p.context}</span></td>
                    <td>{p.currency && p.currency !== 'KES' ? new Intl.NumberFormat('en-US', { style: 'currency', currency: p.currency }).format(p.amount / 100) : fmtKES(p.amount)}</td><td className="font-mono text-xs">{p.phone_masked}</td>
                    <td><span className={cx('rounded-full px-2 py-0.5 text-xs font-semibold', p.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : p.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-700')}>{p.status}</span><br /><span className="text-[11px] text-slate-400">{p.result_desc}</span></td>
                    <td className="font-mono text-xs">{p.receipt || '—'}</td><td className="text-xs">{p.provider}</td><td className="pr-3 text-xs text-slate-500">{dt(p.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.rows.length && <div className="p-6"><Empty>No payments yet. Try the M-Pesa simulation on /mpesa-integration.</Empty></div>}
          </div>
        </div>
      )}
    </>
  );
}

function Audit() {
  const { data, loading } = useLoad('/api/admin/audit');
  return (
    <>
      <H1>Audit log</H1>
      {loading && !data ? <Loading /> : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">When</th><th>Who</th><th>Action</th><th>Entity</th><th className="pr-3">Details</th></tr></thead>
            <tbody>{data.rows.map((r) => <tr key={r.id} className="border-t border-slate-100"><td className="p-3 text-xs text-slate-500">{dt(r.created_at)}</td><td className="text-xs">{r.actor_email || 'system'}</td><td className="font-mono text-xs">{r.action}</td><td className="text-xs">{r.entity ? `${r.entity}:${String(r.entity_id).slice(0, 8)}` : '—'}</td><td className="max-w-[320px] truncate pr-3 font-mono text-[11px] text-slate-500">{r.meta ? JSON.stringify(r.meta) : ''}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

function Users({ me }) {
  const { data, loading, reload } = useLoad('/api/admin/users');
  const [f, setF] = useState({ email: '', name: '', role: 'admin', password: '' });
  const [msg, setMsg] = useState('');
  const add = async (e) => { e.preventDefault(); setMsg(''); try { await api('/api/admin/users', { method: 'POST', body: f }); setF({ email: '', name: '', role: 'admin', password: '' }); reload(); setMsg('User created.'); } catch (e2) { setMsg(e2.details ? Object.values(e2.details).join(' ') : e2.message); } };
  const toggle = async (u) => { await api(`/api/admin/users/${u.id}`, { method: 'PATCH', body: { active: !Number(u.active) } }); reload(); };
  return (
    <>
      <H1>Admin users</H1>
      {loading && !data ? <Loading /> : (
        <div className="space-y-5">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">User</th><th>Role</th><th>Last sign-in</th><th className="pr-3">Status</th></tr></thead>
              <tbody>{data.rows.map((u) => <tr key={u.id} className="border-t border-slate-100"><td className="p-3"><b>{u.name}</b><br /><span className="text-xs text-slate-500">{u.email}</span></td><td className="capitalize">{u.role}</td><td className="text-xs text-slate-500">{dt(u.last_login_at)}</td><td className="pr-3">{me.role === 'owner' && u.id !== me.id ? <button onClick={() => toggle(u)} className={cx('rounded-full px-2.5 py-0.5 text-xs font-semibold', Number(u.active) ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600')}>{Number(u.active) ? 'Active' : 'Disabled'}</button> : <span className="text-xs">{Number(u.active) ? 'Active' : 'Disabled'}</span>}</td></tr>)}</tbody>
            </table>
          </div>
          {me.role === 'owner' && (
            <Box>
              <p className="font-semibold">Invite another administrator</p>
              <form onSubmit={add} className="mt-3 grid gap-3 sm:grid-cols-5">
                <input className="field !py-2.5" placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
                <input className="field !py-2.5" type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
                <select className="field !py-2.5" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option value="admin">Admin</option><option value="viewer">Viewer (read-only)</option><option value="owner">Owner</option></select>
                <input className="field !py-2.5" type="password" placeholder="Temporary password (12+)" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required autoComplete="new-password" />
                <button className="btn-primary">Create user</button>
              </form>
              {msg && <p className="mt-2 text-sm text-slate-600">{msg}</p>}
            </Box>
          )}
        </div>
      )}
    </>
  );
}

function Settings() {
  const { data, loading } = useLoad('/api/admin/settings');
  return (
    <>
      <H1>Settings & integrations</H1>
      {loading && !data ? <Loading /> : (
        <div className="space-y-5">
          <Box>
            <dl className="grid gap-4 text-sm sm:grid-cols-3">
              <div><dt className="text-slate-500">Environment</dt><dd className="font-semibold">{data.environment}</dd></div>
              <div><dt className="text-slate-500">Database</dt><dd className="font-semibold">{data.database}</dd></div>
              <div><dt className="text-slate-500">Site URL</dt><dd className="font-semibold">{data.siteUrl}</dd></div>
            </dl>
          </Box>
          <Box>
            <p className="font-semibold">Integrations</p>
            <p className="mt-1 text-sm text-slate-500">Secrets are managed as environment variables on DigitalOcean App Platform and are never shown here. “Configured” means credentials are present — test each integration before launch.</p>
            <ul className="mt-4 divide-y divide-slate-100">
              {data.integrations.map((i) => <li key={i.name} className="flex items-center justify-between gap-4 py-3 text-sm"><span className="font-medium">{i.name}</span><span className={cx('text-right', i.ok ? 'text-emerald-600' : 'text-slate-400')}>{i.ok ? '● ' : '○ '}{i.note}</span></li>)}
            </ul>
          </Box>
          <Box>
            <p className="font-semibold">Content & demos</p>
            <p className="mt-1 text-sm text-slate-500">Services, demos, market pages and campaign landing pages are defined in <code className="rounded bg-slate-100 px-1">src/content/*.js</code> and deployed through Git, so every change is reviewed and versioned. Demo data is sandboxed in each visitor’s browser and can be reset by them at any time.</p>
            <a href="/demos" target="_blank" className="mt-3 inline-flex items-center gap-1.5 text-sm text-electric">Open Demo Lab <LuExternalLink /></a>
          </Box>
        </div>
      )}
    </>
  );
}

function Marketing({ canEdit }) {
  const { data } = useLoad('/api/admin/marketing/assets');
  const [currency, setCurrency] = useState('KES');
  const [prices, setPrices] = useState(() => { try { return JSON.parse(localStorage.getItem('q_catalog_prices') || '{}'); } catch { return {}; } });
  const [msg, setMsg] = useState('');
  const key = (slug) => `${slug}:${currency}`;
  const setPrice = (slug, v) => { const next = { ...prices, [key(slug)]: v.replace(/[^\d.]/g, '') }; setPrices(next); try { localStorage.setItem('q_catalog_prices', JSON.stringify(next)); } catch { /* ignore */ } };
  const exportCatalog = async () => {
    setMsg('');
    const body = { currency, prices: Object.fromEntries(services.map((s) => [s.slug, Number(prices[key(s.slug)] || 0)])) };
    try { await download('/api/admin/marketing/catalog.csv', `qelvion-meta-catalog-${currency.toLowerCase()}.csv`, { method: 'POST', body }); }
    catch (e) { setMsg(e.message); }
  };
  const files = data?.files || [];
  const groups = {};
  for (const f of files) { const k = f.name.replace(/-(9x16|4x5|1x1)\.(mp4|jpg)$/, ''); (groups[k] = groups[k] || []).push(f); }
  const mb = (b) => `${(b / 1048576).toFixed(1)} MB`;
  return (
    <>
      <H1>Marketing on Meta (Facebook & Instagram)</H1>
      {data && !data.publicUrl && (
        <p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Your site URL is <b>{data.siteUrl}</b>. Meta can only fetch images, videos and links from a public HTTPS address — export the catalog from your live site (https://qelvion.com) or set <code>SITE_URL</code> before uploading it.</p>
      )}
      <div className="grid gap-5 xl:grid-cols-2">
        <Box>
          <p className="flex items-center gap-2 font-semibold"><LuFileSpreadsheet className="text-electric" /> 1. Services catalog (CSV data feed)</p>
          <p className="mt-1 text-sm text-slate-500">Upload in <b>Commerce Manager → Catalog → Data sources → Data feed</b>. Meta requires a price on every item, so enter a <i>starting-from</i> price for each service you want to list — services left blank are skipped. Use a separate feed per currency.</p>
          <div className="mt-4 flex rounded-xl border border-slate-200 bg-white p-1 text-sm">{['KES', 'USD'].map((c) => <button key={c} onClick={() => setCurrency(c)} className={cx('flex-1 rounded-lg py-1.5', currency === c && 'bg-midnight text-white')}>{c === 'KES' ? '🇰🇪 KES feed (Kenya)' : '🌍 USD feed (International)'}</button>)}</div>
          <ul className="mt-4 divide-y divide-slate-100 text-sm">
            {services.map((s) => (
              <li key={s.slug} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0 truncate">{s.name}</span>
                <label className="flex shrink-0 items-center gap-2 text-slate-500">from {currency}
                  <input inputMode="decimal" className="w-32 rounded-lg border border-slate-200 px-2 py-1.5 text-right text-slate-800" placeholder="—" value={prices[key(s.slug)] || ''} onChange={(e) => setPrice(s.slug, e.target.value)} aria-label={`Starting price for ${s.name} in ${currency}`} />
                </label>
              </li>
            ))}
          </ul>
          {msg && <p className="mt-3 text-sm text-red-600">{msg}</p>}
          <button disabled={!canEdit} onClick={exportCatalog} className="btn-primary mt-4 w-full"><LuDownload /> Download {currency} catalog CSV</button>
          <p className="mt-2 text-xs text-slate-500">Each item links to its service page with UTM tags, uses its 1:1 image and its 4:5 demo video, and is labelled by market (custom_label_0) so you can build Kenya and international product sets.</p>
        </Box>
        <Box>
          <p className="flex items-center gap-2 font-semibold"><LuMegaphone className="text-electric" /> 2. Ad copy sheet (one ad per service)</p>
          <p className="mt-1 text-sm text-slate-500">Primary text, headline, link description, landing page, UTM tags, call to action and the matching video for every service. Column names follow Meta's bulk-import spreadsheet (<b>Body</b> = primary text, <b>Title</b> = headline): in Ads Manager use <b>Export → Import ads in bulk → download template</b>, then paste these columns in. Or use it as your checklist when creating ads by hand.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button onClick={() => download('/api/admin/marketing/ads.csv?market=KE', 'qelvion-meta-ad-copy-ke.csv').catch((e) => setMsg(e.message))} className="btn-outline"><LuDownload /> Kenya ad copy CSV</button>
            <button onClick={() => download('/api/admin/marketing/ads.csv?market=INTL', 'qelvion-meta-ad-copy-intl.csv').catch((e) => setMsg(e.message))} className="btn-outline"><LuDownload /> International ad copy CSV</button>
          </div>
          <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1 text-xs">
            {services.map((s) => (
              <div key={s.slug} className="rounded-lg bg-slate-50 p-3">
                <p className="font-semibold">{s.name}</p>
                <p className="mt-1"><span className="font-semibold text-slate-500">🇰🇪</span> <b>{adCopy[s.slug].KE.headline}</b> — {adCopy[s.slug].KE.primary}</p>
                <p className="mt-1"><span className="font-semibold text-slate-500">🌍</span> <b>{adCopy[s.slug].INTL.headline}</b> — {adCopy[s.slug].INTL.primary}</p>
              </div>
            ))}
          </div>
        </Box>
      </div>
      <Box className="mt-5">
        <p className="flex items-center gap-2 font-semibold"><LuFilm className="text-electric" /> 3. Ad videos & images</p>
        <p className="mt-1 text-sm text-slate-500"><b>9:16</b> for Reels & Stories · <b>4:5</b> for Facebook & Instagram feeds · <b>1:1</b> catalog images. Each video opens with a hook, shows the real demo, and ends with your call to action. Upload them in Ads Manager or Meta Business Suite → Content → Media library.</p>
        {!files.length && <p className="mt-4 text-sm text-slate-500">No ad creatives found in <code>public/media/ads/</code>.</p>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(groups).map(([k, fs]) => (
            <div key={k} className="rounded-xl border border-slate-200 p-3">
              <p className="mb-2 text-sm font-semibold">{k}</p>
              {fs.filter((f) => f.name.endsWith('.mp4')).slice(0, 1).map((f) => <video key={f.name} src={`${f.url}#t=2.5`} className="mb-2 max-h-72 w-full rounded-lg bg-black object-contain" muted controls playsInline preload="metadata" />)}
              {fs.filter((f) => f.name.endsWith('.jpg')).slice(0, 1).map((f) => <img key={f.name} src={f.url} alt="" className="mb-2 w-full rounded-lg" loading="lazy" />)}
              <ul className="space-y-1 text-xs">{fs.map((f) => <li key={f.name}><a href={f.url} download className="flex items-center justify-between gap-2 text-electric hover:underline"><span className="truncate">{f.name}</span><span className="shrink-0 text-slate-400">{mb(f.size)}</span></a></li>)}</ul>
            </div>
          ))}
        </div>
      </Box>
      <Box className="mt-5">
        <p className="font-semibold">Recommended setup</p>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-slate-600">
          <li>Install the Meta Pixel and Conversions API (see <code>docs/TRACKING.md</code>) so Meta can optimise for leads.</li>
          <li>Create two campaigns with the <b>Leads</b> objective: <i>Kenya</i> (KES copy, M-Pesa videos) and <i>International</i> (USD copy, card videos).</li>
          <li>One ad set per service, sending traffic to its <code>/lp/</code> landing page. Use the 9:16 video for Reels/Stories and the 4:5 video for feeds.</li>
          <li>Upload the catalog to run catalog ads or show your services on your Facebook/Instagram shop tab, and retarget Demo Lab visitors.</li>
          <li>Watch <b>Admin → Attribution</b>: it shows which ads produce qualified leads, not just clicks.</li>
        </ol>
      </Box>
    </>
  );
}
