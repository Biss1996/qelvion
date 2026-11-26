import { useMemo, useState } from 'react';
import {
  LuSquareKanban, LuUsers, LuChartColumn, LuCreditCard, LuPlus, LuX, LuChevronLeft, LuChevronRight, LuMessageSquare, LuCalendar,
  LuFlag, LuLogOut, LuRocket, LuTrash2, LuCrown, LuCheck, LuMenu, LuFolder, LuActivity,
} from 'react-icons/lu';
import { useStored, cx } from '../../lib/hooks.js';
import { demoKey, useDemo } from '../DemoRunner.jsx';
import MpesaSimulator from '../../components/MpesaSimulator.jsx';
import CardCheckout from '../../components/CardCheckout.jsx';

const K = (k) => demoKey('taskpilot', k);
const COLS = [['todo', 'To do'], ['doing', 'In progress'], ['review', 'Review'], ['done', 'Done']];
const PLANS = [
  { id: 'free', name: 'Free', price: 0, usd: 0, projects: 3, members: 3, features: ['3 projects', '3 members', 'Kanban boards', 'Basic analytics'] },
  { id: 'pro', name: 'Pro', price: 1500, usd: 12, projects: 20, members: 15, features: ['20 projects', '15 members', 'Advanced analytics', 'Priority support'] },
  { id: 'business', name: 'Business', price: 4500, usd: 35, projects: 999, members: 999, features: ['Unlimited projects', 'Unlimited members', 'SSO & audit log', 'Dedicated success manager'] },
];
const PRI = { High: 'bg-red-100 text-red-700', Medium: 'bg-amber-100 text-amber-800', Low: 'bg-slate-100 text-slate-600' };
const d = (days) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

function seed() {
  const members = [
    { id: 'm1', name: 'Amani Njoroge', role: 'Owner', color: '#8B5CF6' }, { id: 'm2', name: 'Zawadi Ochieng', role: 'Designer', color: '#EC4899' },
    { id: 'm3', name: 'Kevin Mutua', role: 'Developer', color: '#0EA5E9' },
  ];
  const projects = [{ id: 'p1', name: 'Website Redesign', color: '#8B5CF6' }, { id: 'p2', name: 'Mobile App Launch', color: '#0EA5E9' }];
  const T = (id, project, title, status, assignee, priority, due, comments = [], doneAgo) => ({ id, project, title, status, assignee, priority, due, desc: '', comments, created: new Date(Date.now() - 30 * 864e5).toISOString(), doneAt: doneAgo != null ? new Date(Date.now() - doneAgo * 864e5).toISOString() : null });
  const tasks = [
    T('t1', 'p1', 'Define sitemap and page structure', 'done', 'm1', 'High', d(-12), [{ by: 'm2', text: 'Approved by client ✔', at: new Date().toISOString() }], 20),
    T('t2', 'p1', 'Homepage hero concepts', 'done', 'm2', 'High', d(-6), [], 13),
    T('t3', 'p1', 'Design system: colours & typography', 'review', 'm2', 'Medium', d(2)),
    T('t4', 'p1', 'Build responsive header & navigation', 'doing', 'm3', 'High', d(3), [{ by: 'm3', text: 'Mobile menu done, testing on Safari.', at: new Date().toISOString() }]),
    T('t5', 'p1', 'Contact form with WhatsApp CTA', 'todo', 'm3', 'Medium', d(6)),
    T('t6', 'p1', 'SEO meta and sitemap', 'todo', 'm1', 'Low', d(9)),
    T('t7', 'p2', 'Onboarding screens', 'doing', 'm2', 'High', d(1)),
    T('t8', 'p2', 'Set up push notifications', 'todo', 'm3', 'Medium', d(8)),
    T('t9', 'p2', 'Play Store listing copy', 'done', 'm1', 'Low', d(-3), [], 5),
    T('t10', 'p1', 'Performance audit', 'done', 'm3', 'Medium', d(-20), [], 27),
    T('t11', 'p2', 'API authentication flow', 'done', 'm3', 'High', d(-9), [], 9),
  ];
  return { plan: 'free', members, projects, tasks, activity: [{ at: new Date().toISOString(), text: 'Workspace created' }], invoices: [] };
}

export default function TaskPilot() {
  const { interact } = useDemo();
  const [session, setSession] = useStored(K('session'), null);
  const [ws, setWs] = useStored(K('ws'), seed);
  const [view, setView] = useState('board');
  const [projectId, setProjectId] = useState('p1');
  const [nav, setNav] = useState(false);
  const log = (w, text) => { w.activity.unshift({ at: new Date().toISOString(), text: `${session?.name?.split(' ')[0] || 'Someone'} ${text}` }); w.activity = w.activity.slice(0, 40); };
  const mutate = (fn) => setWs((w) => { const c = structuredClone(w); fn(c); return c; });
  const plan = PLANS.find((p) => p.id === ws.plan);

  if (!session) return <Auth onAuth={(u) => { setSession(u); interact('login'); }} />;
  const project = ws.projects.find((p) => p.id === projectId) || ws.projects[0];

  return (
    <div className="flex min-h-[calc(100dvh-48px)] bg-[#F7F5FF] font-sans text-slate-800">
      <aside className={cx('fixed bottom-0 left-0 top-12 z-40 w-64 flex-col border-r border-violet-100 bg-white p-4 lg:static lg:flex', nav ? 'flex' : 'hidden')}>
        <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-600 text-white"><LuRocket /></span><span><b className="block leading-tight">TaskPilot</b><span className="text-xs text-slate-500">Amani Studio · {plan.name}</span></span></div>
        <nav className="mt-6 space-y-1 text-sm">
          {[['board', 'Board', LuSquareKanban], ['team', 'Team', LuUsers], ['analytics', 'Analytics', LuChartColumn], ['billing', 'Billing', LuCreditCard]].map(([k, l, I]) => (
            <button key={k} onClick={() => { setView(k); setNav(false); interact(`view_${k}`); }} className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-2.5', view === k ? 'bg-violet-50 font-semibold text-violet-700' : 'text-slate-600 hover:bg-slate-50')}><I className="h-4 w-4" /> {l}</button>
          ))}
        </nav>
        <div className="mt-6 flex items-center justify-between px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Projects <span>{ws.projects.length}/{plan.projects > 99 ? '∞' : plan.projects}</span></div>
        <div className="mt-2 flex-1 space-y-1 overflow-y-auto text-sm">
          {ws.projects.map((p) => <button key={p.id} onClick={() => { setProjectId(p.id); setView('board'); setNav(false); }} className={cx('flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left', project.id === p.id && view === 'board' ? 'bg-slate-100 font-medium' : 'hover:bg-slate-50')}><span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />{p.name}</button>)}
          <NewProject ws={ws} plan={plan} onCreate={(name) => { const id = `p${Date.now()}`; mutate((w) => { w.projects.push({ id, name, color: `hsl(${Math.floor(Math.random() * 360)} 70% 55%)` }); log(w, `created project “${name}”`); }); setProjectId(id); setView('board'); interact('create_project'); }} onUpgrade={() => setView('billing')} />
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm"><span className="truncate"><b className="block truncate">{session.name}</b><span className="text-xs text-slate-500">{session.email}</span></span><button onClick={() => setSession(null)} aria-label="Sign out" className="text-slate-400 hover:text-slate-700"><LuLogOut /></button></div>
      </aside>
      {nav && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setNav(false)} />}
      <main className="min-w-0 flex-1 p-4 sm:p-6">
        <div className="mb-4 flex items-center gap-3 lg:hidden"><button className="rounded-lg border bg-white p-2" onClick={() => setNav(true)} aria-label="Menu"><LuMenu /></button><b>TaskPilot</b></div>
        {view === 'board' && <Board ws={ws} project={project} mutate={mutate} log={log} interact={interact} />}
        {view === 'team' && <Team ws={ws} plan={plan} mutate={mutate} log={log} interact={interact} onUpgrade={() => setView('billing')} />}
        {view === 'analytics' && <Analytics ws={ws} />}
        {view === 'billing' && <Billing ws={ws} mutate={mutate} log={log} interact={interact} />}
      </main>
    </div>
  );
}

function Auth({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: 'Amani Njoroge', email: 'amani@taskpilot.demo', password: 'demo1234' });
  const [err, setErr] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (f.password.length < 6) return setErr('Password must be at least 6 characters.');
    onAuth({ name: mode === 'register' ? f.name : f.name || 'Amani Njoroge', email: f.email });
  };
  return (
    <div className="grid min-h-[calc(100dvh-48px)] bg-gradient-to-br from-violet-600 via-violet-700 to-indigo-800 lg:grid-cols-2">
      <div className="hidden flex-col justify-center p-12 text-white lg:flex">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><LuRocket className="h-6 w-6" /></span>
        <h1 className="mt-6 font-display text-5xl font-bold leading-tight">Ship projects,<br />not status meetings.</h1>
        <p className="mt-4 max-w-md text-lg text-violet-100">Boards, team collaboration and analytics for agencies and product teams.</p>
        <ul className="mt-8 space-y-2 text-violet-100">{['Kanban boards with drag & drop', 'Team workload and progress analytics', 'Pay monthly by card — or M-Pesa in Kenya'].map((x) => <li key={x} className="flex items-center gap-2"><LuCheck /> {x}</li>)}</ul>
      </div>
      <div className="grid place-items-center p-4">
        <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
          <h2 className="font-display text-2xl font-bold">{mode === 'login' ? 'Welcome back' : 'Start your free workspace'}</h2>
          <p className="mt-1 text-sm text-slate-500">Demo account — data stays in your browser.</p>
          <div className="mt-6 space-y-3">
            {mode === 'register' && <input className="field" placeholder="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />}
            <input className="field" type="email" placeholder="Work email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
            <input className="field" type="password" placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required aria-label="Password (demo)" />
          </div>
          {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
          <button className="btn mt-5 w-full bg-violet-600 !py-3 text-white hover:bg-violet-700" data-testid="tp-login">{mode === 'login' ? 'Sign in' : 'Create workspace'}</button>
          <button type="button" className="mt-4 w-full text-center text-sm text-violet-700" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'New to TaskPilot? Create an account' : 'Already have an account? Sign in'}</button>
        </form>
      </div>
    </div>
  );
}

function NewProject({ ws, plan, onCreate, onUpgrade }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const atLimit = ws.projects.length >= plan.projects;
  if (!open) return <button onClick={() => setOpen(true)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-violet-700 hover:bg-violet-50"><LuPlus /> New project</button>;
  if (atLimit) return <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">Your {plan.name} plan allows {plan.projects} projects. <button onClick={() => { setOpen(false); onUpgrade(); }} className="font-semibold underline">Upgrade</button></div>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) { onCreate(name.trim()); setName(''); setOpen(false); } }} className="flex gap-1 px-1">
      <input autoFocus className="min-w-0 flex-1 rounded-lg border px-2 py-1.5 text-sm" placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} />
      <button className="rounded-lg bg-violet-600 px-2 text-white" aria-label="Create"><LuCheck /></button>
    </form>
  );
}

const Avatar = ({ m, size = 'h-7 w-7' }) => m ? <span className={cx('grid shrink-0 place-items-center rounded-full text-[11px] font-bold text-white', size)} style={{ background: m.color }} title={m.name}>{m.name.split(' ').map((x) => x[0]).join('')}</span> : null;

function Board({ ws, project, mutate, log, interact }) {
  const [drag, setDrag] = useState(null);
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(null);
  const [title, setTitle] = useState('');
  const tasks = ws.tasks.filter((t) => t.project === project.id);
  const member = (id) => ws.members.find((m) => m.id === id);
  const move = (id, status) => {
    mutate((w) => { const t = w.tasks.find((x) => x.id === id); if (t.status !== status) { t.status = status; t.doneAt = status === 'done' ? new Date().toISOString() : null; log(w, `moved “${t.title}” to ${COLS.find(([k]) => k === status)[1]}`); } });
    interact('move_task');
  };
  const done = tasks.filter((t) => t.status === 'done').length;
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400"><LuFolder /> Project</p><h1 className="font-display text-2xl font-bold">{project.name}</h1></div>
        <div className="flex items-center gap-3"><div className="flex -space-x-2">{ws.members.slice(0, 5).map((m) => <Avatar key={m.id} m={m} size="h-8 w-8 ring-2 ring-white" />)}</div><span className="text-sm text-slate-500">{done}/{tasks.length} done</span></div>
      </div>
      <div className="mb-5 h-2 overflow-hidden rounded-full bg-violet-100"><div className="h-2 rounded-full bg-violet-600 transition-all" style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }} /></div>
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
        {COLS.map(([k, l], ci) => (
          <section key={k} className={cx('w-[82vw] max-w-[320px] shrink-0 snap-start rounded-2xl bg-white/70 p-3 lg:w-auto lg:max-w-none', drag && 'ring-2 ring-violet-200')}
            onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag) move(drag, k); setDrag(null); }} aria-label={l}>
            <div className="mb-3 flex items-center justify-between px-1"><h2 className="text-sm font-semibold">{l} <span className="ml-1 text-slate-400">{tasks.filter((t) => t.status === k).length}</span></h2><button onClick={() => { setAdding(k); setTitle(''); }} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100" aria-label={`Add task to ${l}`}><LuPlus /></button></div>
            <div className="space-y-2.5">
              {adding === k && (
                <form onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; mutate((w) => { w.tasks.push({ id: `t${Date.now()}`, project: project.id, title: title.trim(), status: k, assignee: 'm1', priority: 'Medium', due: d(7), desc: '', comments: [], created: new Date().toISOString(), doneAt: k === 'done' ? new Date().toISOString() : null }); log(w, `added “${title.trim()}”`); }); setAdding(null); interact('add_task'); }} className="rounded-xl border-2 border-violet-300 bg-white p-2">
                  <input autoFocus className="w-full px-1 py-1 text-sm focus:outline-none" placeholder="Task title…" value={title} onChange={(e) => setTitle(e.target.value)} />
                  <div className="mt-2 flex justify-end gap-2"><button type="button" onClick={() => setAdding(null)} className="text-xs text-slate-500">Cancel</button><button className="rounded-lg bg-violet-600 px-3 py-1 text-xs font-semibold text-white">Add</button></div>
                </form>
              )}
              {tasks.filter((t) => t.status === k).map((t) => (
                <article key={t.id} draggable onDragStart={() => setDrag(t.id)} onDragEnd={() => setDrag(null)} className={cx('group cursor-grab rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:shadow-md active:cursor-grabbing', drag === t.id && 'opacity-50')} data-testid="task-card">
                  <button onClick={() => setOpen(t.id)} className="block w-full text-left">
                    <div className="flex items-start justify-between gap-2"><p className={cx('text-sm font-medium leading-snug', k === 'done' && 'text-slate-400 line-through')}>{t.title}</p><Avatar m={member(t.assignee)} /></div>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className={cx('rounded-md px-1.5 py-0.5 font-semibold', PRI[t.priority])}>{t.priority}</span>
                      <span className={cx('flex items-center gap-1', t.status !== 'done' && t.due < d(0) ? 'font-semibold text-red-600' : 'text-slate-500')}><LuCalendar className="h-3 w-3" />{new Date(t.due).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                      {t.comments.length > 0 && <span className="flex items-center gap-1 text-slate-500"><LuMessageSquare className="h-3 w-3" />{t.comments.length}</span>}
                    </div>
                  </button>
                  <div className="mt-2 flex justify-between opacity-100 lg:opacity-0 lg:group-hover:opacity-100">
                    <button disabled={ci === 0} onClick={() => move(t.id, COLS[ci - 1][0])} className="rounded p-1 text-slate-400 hover:bg-slate-100 disabled:invisible" aria-label="Move left"><LuChevronLeft /></button>
                    <button disabled={ci === COLS.length - 1} onClick={() => move(t.id, COLS[ci + 1][0])} className="rounded p-1 text-slate-400 hover:bg-slate-100 disabled:invisible" aria-label="Move right" data-testid="move-right"><LuChevronRight /></button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
      {open && <TaskModal task={ws.tasks.find((t) => t.id === open)} ws={ws} mutate={mutate} log={log} onClose={() => setOpen(null)} interact={interact} />}
    </>
  );
}

function TaskModal({ task, ws, mutate, log, onClose, interact }) {
  const [comment, setComment] = useState('');
  if (!task) return null;
  const set = (patch) => mutate((w) => Object.assign(w.tasks.find((t) => t.id === task.id), patch));
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <input className="w-full font-display text-xl font-bold focus:outline-none" value={task.title} onChange={(e) => set({ title: e.target.value })} aria-label="Task title" />
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100" aria-label="Close"><LuX /></button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <label className="text-slate-500">Status<select className="mt-1 w-full rounded-lg border px-2 py-1.5 text-slate-800" value={task.status} onChange={(e) => set({ status: e.target.value, doneAt: e.target.value === 'done' ? new Date().toISOString() : null })}>{COLS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label className="text-slate-500">Assignee<select className="mt-1 w-full rounded-lg border px-2 py-1.5 text-slate-800" value={task.assignee} onChange={(e) => set({ assignee: e.target.value })}>{ws.members.filter((m) => !m.pending).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
          <label className="text-slate-500"><span className="flex items-center gap-1"><LuFlag className="h-3 w-3" />Priority</span><select className="mt-1 w-full rounded-lg border px-2 py-1.5 text-slate-800" value={task.priority} onChange={(e) => set({ priority: e.target.value })}>{['High', 'Medium', 'Low'].map((p) => <option key={p}>{p}</option>)}</select></label>
          <label className="text-slate-500">Due<input type="date" className="mt-1 w-full rounded-lg border px-2 py-1.5 text-slate-800" value={task.due} onChange={(e) => set({ due: e.target.value })} /></label>
        </div>
        <textarea className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm" rows={3} placeholder="Add a description…" value={task.desc} onChange={(e) => set({ desc: e.target.value })} />
        <h3 className="mt-4 text-sm font-semibold">Comments</h3>
        <ul className="mt-2 space-y-2">{task.comments.map((c, i) => <li key={i} className="flex gap-2 text-sm"><Avatar m={ws.members.find((m) => m.id === c.by)} /><div className="rounded-xl bg-slate-50 px-3 py-2"><b className="text-xs">{ws.members.find((m) => m.id === c.by)?.name}</b><p>{c.text}</p></div></li>)}</ul>
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!comment.trim()) return; mutate((w) => { w.tasks.find((t) => t.id === task.id).comments.push({ by: 'm1', text: comment.trim(), at: new Date().toISOString() }); log(w, `commented on “${task.title}”`); }); setComment(''); interact('comment'); }}>
          <input className="field !py-2" placeholder="Write a comment… (@mention teammates)" value={comment} onChange={(e) => setComment(e.target.value)} />
          <button className="rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white">Send</button>
        </form>
        <button onClick={() => { mutate((w) => { w.tasks = w.tasks.filter((t) => t.id !== task.id); log(w, `deleted “${task.title}”`); }); onClose(); }} className="mt-5 flex items-center gap-1.5 text-sm text-red-600"><LuTrash2 /> Delete task</button>
      </div>
    </div>
  );
}

function Team({ ws, plan, mutate, log, interact, onUpgrade }) {
  const [email, setEmail] = useState('');
  const atLimit = ws.members.length >= plan.members;
  return (
    <>
      <h1 className="mb-5 font-display text-2xl font-bold">Team</h1>
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-2xl bg-white p-5">
          <ul className="divide-y">
            {ws.members.map((m) => <li key={m.id} className="flex items-center justify-between gap-3 py-3"><span className="flex items-center gap-3"><Avatar m={m} size="h-10 w-10" /><span><b className="block">{m.name}</b><span className="text-xs text-slate-500">{m.pending ? 'Invitation sent' : m.role}</span></span></span><span className="text-sm text-slate-500">{ws.tasks.filter((t) => t.assignee === m.id && t.status !== 'done').length} open tasks</span></li>)}
          </ul>
          {atLimit ? (
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Member limit reached on {plan.name}. <button className="font-semibold underline" onClick={onUpgrade}>Upgrade to invite more</button></p>
          ) : (
            <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); const name = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()); mutate((w) => { w.members.push({ id: `m${Date.now()}`, name, role: 'Member', color: `hsl(${Math.floor(Math.random() * 360)} 60% 50%)`, pending: true }); log(w, `invited ${email}`); }); setEmail(''); interact('invite_member'); }}>
              <input type="email" required className="field !py-2.5" placeholder="colleague@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button className="rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white">Invite</button>
            </form>
          )}
        </div>
        <div className="rounded-2xl bg-white p-5">
          <h2 className="flex items-center gap-2 font-semibold"><LuActivity /> Activity</h2>
          <ul className="mt-3 space-y-3 text-sm">{ws.activity.slice(0, 12).map((a, i) => <li key={i} className="border-l-2 border-violet-200 pl-3"><p>{a.text}</p><p className="text-xs text-slate-400">{new Date(a.at).toLocaleString()}</p></li>)}</ul>
        </div>
      </div>
    </>
  );
}

function Analytics({ ws }) {
  const weeks = useMemo(() => Array.from({ length: 6 }, (_, i) => {
    const end = Date.now() - (5 - i) * 7 * 864e5; const start = end - 7 * 864e5;
    return { label: `W${i + 1}`, v: ws.tasks.filter((t) => t.doneAt && new Date(t.doneAt) > start && new Date(t.doneAt) <= end).length };
  }), [ws]);
  const max = Math.max(1, ...weeks.map((w) => w.v));
  const total = ws.tasks.length; const doneN = ws.tasks.filter((t) => t.status === 'done').length;
  const overdue = ws.tasks.filter((t) => t.status !== 'done' && t.due < d(0)).length;
  return (
    <>
      <h1 className="mb-5 font-display text-2xl font-bold">Analytics</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[['Total tasks', total], ['Completed', doneN], ['Completion rate', `${Math.round((doneN / Math.max(1, total)) * 100)}%`], ['Overdue', overdue]].map(([k, v]) => <div key={k} className="rounded-2xl bg-white p-5"><p className="text-xs text-slate-500">{k}</p><p className="mt-1 font-display text-2xl font-bold">{v}</p></div>)}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-5">
          <p className="font-semibold">Tasks completed per week</p>
          <div className="mt-6 flex h-44 items-end gap-3">{weeks.map((w) => <div key={w.label} className="flex flex-1 flex-col items-center gap-1"><span className="text-xs font-semibold">{w.v}</span><div className="w-full rounded-t-lg bg-gradient-to-t from-violet-600 to-fuchsia-400" style={{ height: `${(w.v / max) * 130 + 4}px` }} /><span className="text-xs text-slate-400">{w.label}</span></div>)}</div>
        </div>
        <div className="rounded-2xl bg-white p-5">
          <p className="font-semibold">Workload by member</p>
          <ul className="mt-5 space-y-4">{ws.members.filter((m) => !m.pending).map((m) => { const open = ws.tasks.filter((t) => t.assignee === m.id && t.status !== 'done').length; const dn = ws.tasks.filter((t) => t.assignee === m.id && t.status === 'done').length; return <li key={m.id}><div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><Avatar m={m} />{m.name}</span><span className="text-slate-500">{open} open · {dn} done</span></div><div className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-100"><div className="bg-violet-600" style={{ width: `${(dn / Math.max(1, open + dn)) * 100}%` }} /><div className="bg-violet-200" style={{ width: `${(open / Math.max(1, open + dn)) * 100}%` }} /></div></li>; })}</ul>
        </div>
      </div>
      <div className="mt-4 rounded-2xl bg-white p-5">
        <p className="font-semibold">Status distribution</p>
        <div className="mt-4 flex h-4 overflow-hidden rounded-full">{COLS.map(([k], i) => { const n = ws.tasks.filter((t) => t.status === k).length; return <div key={k} style={{ width: `${(n / Math.max(1, total)) * 100}%`, background: ['#CBD5E1', '#A78BFA', '#F59E0B', '#7C3AED'][i] }} />; })}</div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">{COLS.map(([k, l], i) => <span key={k} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: ['#CBD5E1', '#A78BFA', '#F59E0B', '#7C3AED'][i] }} />{l}: {ws.tasks.filter((t) => t.status === k).length}</span>)}</div>
      </div>
    </>
  );
}

function Billing({ ws, mutate, log, interact }) {
  // Regional pricing: KES plans for Kenya (M-Pesa or card), USD plans internationally (card).
  const { money: m } = useDemo();
  const priceOf = (p) => (m.intl ? p.usd : p.price);
  const fmtP = (v) => m.fc(v, m.currency);
  const [checkout, setCheckout] = useState(null);
  const [methodState, setMethod] = useState('mpesa');
  const method = m.intl ? 'card' : methodState;
    const seats = ws.members.length;
  const upgrade = (p, payment) => {
    mutate((w) => { w.plan = p.id; w.invoices.unshift({ id: `TP-${1000 + w.invoices.length}`, at: new Date().toISOString(), plan: p.name, amount: priceOf(p) * seats, currency: m.currency, method: payment.method, receipt: payment.receipt }); log(w, `upgraded to ${p.name}`); });
    interact('subscription_upgrade'); setCheckout(null);
  };
  return (
    <>
      <h1 className="mb-1 font-display text-2xl font-bold">Billing</h1>
      <p className="mb-5 text-sm text-slate-500">Prices are per member, per month, with regional pricing ({m.intl ? 'USD worldwide' : 'KES in Kenya'}) — fictional SaaS pricing for this demo. {seats} member(s) in this workspace.</p>
      <div className="grid gap-4 lg:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.id} className={cx('relative rounded-2xl border-2 bg-white p-6', ws.plan === p.id ? 'border-violet-600' : 'border-transparent')}>
            {p.id === 'pro' && <span className="absolute -top-3 left-6 flex items-center gap-1 rounded-full bg-violet-600 px-2.5 py-0.5 text-xs font-semibold text-white"><LuCrown className="h-3 w-3" /> Most popular</span>}
            <p className="font-semibold">{p.name}</p>
            <p className="mt-2 font-display text-3xl font-bold">{p.price ? fmtP(priceOf(p)) : 'Free'}<span className="text-sm font-normal text-slate-500">{p.price ? ' /member/mo' : ''}</span></p>
            <ul className="mt-5 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex items-center gap-2"><LuCheck className="text-violet-600" />{f}</li>)}</ul>
            {ws.plan === p.id ? <p className="mt-6 rounded-xl bg-violet-50 py-2.5 text-center text-sm font-semibold text-violet-700">Current plan</p>
              : p.price > (PLANS.find((x) => x.id === ws.plan).price) ? <button onClick={() => { setCheckout(p); interact('open_checkout'); }} className="btn mt-6 w-full bg-violet-600 text-white hover:bg-violet-700" data-testid={`upgrade-${p.id}`}>Upgrade to {p.name}</button>
                : <button onClick={() => mutate((w) => { w.plan = p.id; log(w, `changed plan to ${p.name}`); })} className="btn mt-6 w-full border border-slate-200">Switch to {p.name}</button>}
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-2xl bg-white p-5">
        <p className="font-semibold">Invoices</p>
        <ul className="mt-3 divide-y text-sm">{ws.invoices.map((i) => <li key={i.id} className="flex flex-wrap justify-between gap-2 py-2.5"><span><b>{i.id}</b> · {i.plan} · {new Date(i.at).toLocaleDateString()}</span><span>{m.fc(i.amount, i.currency || 'KES')} · {i.method} <span className="font-mono text-xs text-slate-400">{i.receipt}</span></span></li>)}{!ws.invoices.length && <li className="py-2 text-slate-500">No invoices yet.</li>}</ul>
      </div>
      {checkout && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={() => setCheckout(null)}>
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Upgrade to {checkout.name}</h2><button onClick={() => setCheckout(null)} aria-label="Close"><LuX /></button></div>
            <p className="mt-1 text-sm text-slate-500">{seats} member(s) × {fmtP(priceOf(checkout))} = <b className="text-slate-800">{fmtP(priceOf(checkout) * seats)}</b> / month</p>
            {!m.intl && <div className="mt-4 grid grid-cols-2 gap-2 text-sm">{[['mpesa', 'M-Pesa'], ['card', 'Card']].map(([k, l]) => <button key={k} onClick={() => setMethod(k)} className={cx('rounded-xl border py-2.5 font-medium', method === k ? 'border-violet-600 bg-violet-50 text-violet-700' : '')}>{l}</button>)}</div>}
            <div className="mt-4">
              {method === 'mpesa' ? (
                <MpesaSimulator compact amount={checkout.price * seats} reference={`TP-${checkout.id.toUpperCase()}`} merchant="TASKPILOT" description={`TaskPilot ${checkout.name}`} onResult={(r) => { if (r.status === 'paid') setTimeout(() => upgrade(checkout, { method: 'M-Pesa', receipt: r.receipt }), 800); }} />
              ) : (
                <CardCheckout compact amount={m.minor(priceOf(checkout) * seats)} currency={m.currency} reference={`TP-${checkout.id.toUpperCase()}`} description={`TaskPilot ${checkout.name}`} accent="bg-violet-600 hover:bg-violet-700"
                  onResult={(r) => { if (r.status === 'paid') setTimeout(() => upgrade(checkout, { method: 'Card', receipt: r.receipt }), 800); }} />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
