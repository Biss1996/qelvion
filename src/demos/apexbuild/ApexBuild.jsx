import { useState } from 'react';
import { LuMenu, LuX, LuArrowRight, LuHardHat, LuBuilding2, LuRoute, LuDroplets, LuFactory, LuRuler, LuShieldCheck, LuClock, LuPhone, LuMail, LuMapPin, LuCircleCheck, LuChevronRight, LuInbox } from 'react-icons/lu';
import { useStored, cx } from '../../lib/hooks.js';
import { demoKey, useDemo } from '../DemoRunner.jsx';

// ApexBuild Engineering Ltd is a FICTIONAL company. All projects, people and figures are sample content.
const Y = '#EAB308';
const SERVICES = [
  { icon: LuBuilding2, t: 'Commercial Construction', d: 'Offices, retail centres and mixed-use developments delivered on programme.' },
  { icon: LuRoute, t: 'Roads & Civil Works', d: 'Access roads, drainage, culverts and site infrastructure.' },
  { icon: LuDroplets, t: 'Water & Sanitation', d: 'Boreholes, storage tanks, reticulation and treatment works.' },
  { icon: LuFactory, t: 'Industrial Facilities', d: 'Warehouses, factories and cold-chain facilities with steel structures.' },
  { icon: LuRuler, t: 'Design & Build', d: 'Single-point responsibility from concept and approvals to handover.' },
  { icon: LuHardHat, t: 'Project Management', d: 'Cost control, scheduling and quality assurance on your behalf.' },
];
const PROJECTS = [
  { id: 1, name: 'Riverside Business Park', sector: 'Commercial', loc: 'Nairobi', year: 2025, size: '12,400 m²', seed: 3, d: 'Six-storey Grade A office block with basement parking and solar-ready roof.' },
  { id: 2, name: 'Athi Logistics Hub', sector: 'Industrial', loc: 'Machakos', year: 2024, size: '18,000 m²', seed: 7, d: 'Steel-frame warehouse with cross-dock loading bays and cold rooms.' },
  { id: 3, name: 'Kisumu Lakeside Road', sector: 'Infrastructure', loc: 'Kisumu', year: 2024, size: '6.2 km', seed: 11, d: 'Dual carriageway upgrade with storm-water drainage and NMT walkways.' },
  { id: 4, name: 'Greenhill Residences', sector: 'Residential', loc: 'Kiambu', year: 2025, size: '84 units', seed: 5, d: 'Gated community of townhouses with water recycling.' },
  { id: 5, name: 'Nakuru Water Works', sector: 'Infrastructure', loc: 'Nakuru', year: 2023, size: '2.5 ML/day', seed: 13, d: 'Treatment plant expansion and 14 km of distribution pipeline.' },
  { id: 6, name: 'Coastline Retail Centre', sector: 'Commercial', loc: 'Mombasa', year: 2023, size: '9,800 m²', seed: 9, d: 'Shopping centre with anchor supermarket and food court.' },
];
const TEAM = [['Eng. Ruth Achieng', 'Managing Director'], ['Eng. Samuel Kiptoo', 'Head of Civil Works'], ['Arch. Lydia Mutua', 'Design Lead'], ['QS Brian Omondi', 'Commercial Manager']];

function Skyline({ seed = 1, className = '' }) {
  const rnd = (i) => { const x = Math.sin(seed * 999 + i * 77) * 10000; return x - Math.floor(x); };
  const blocks = Array.from({ length: 9 }, (_, i) => ({ x: i * 44 + rnd(i) * 8, w: 30 + rnd(i + 20) * 18, h: 60 + rnd(i + 40) * 120 }));
  return (
    <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id={`sky${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f2937" /><stop offset="1" stopColor="#4b5563" /></linearGradient></defs>
      <rect width="400" height="240" fill={`url(#sky${seed})`} />
      <circle cx={300 + rnd(3) * 60} cy={50} r="22" fill={Y} opacity=".85" />
      {blocks.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={240 - b.h} width={b.w} height={b.h} fill={i % 3 === 0 ? '#111827' : '#1f2937'} stroke="#374151" />
          {Array.from({ length: Math.floor(b.h / 18) }, (_, r) => <rect key={r} x={b.x + 6} y={240 - b.h + 8 + r * 18} width={b.w - 12} height="6" fill={rnd(i * 10 + r) > 0.55 ? Y : '#374151'} opacity=".7" />)}
        </g>
      ))}
      <g stroke={Y} strokeWidth="3" fill="none"><path d={`M${60 + seed * 7} 240 V40 H${200 + seed * 5}`} /><path d={`M${60 + seed * 7} 60 L${100 + seed * 7} 40`} /><path d={`M${180 + seed * 5} 40 v40`} /></g>
    </svg>
  );
}

export default function ApexBuild() {
  const { interact } = useDemo();
  const [page, setPage] = useState('home');
  const [menu, setMenu] = useState(false);
  const [quotes, setQuotes] = useStored(demoKey('apexbuild', 'quotes'), []);
  const go = (p) => { setPage(p); setMenu(false); window.scrollTo(0, 0); interact(`nav_${p}`); };
  const links = [['home', 'Home'], ['services', 'Services'], ['projects', 'Projects'], ['team', 'Team'], ['quote', 'Get a Quote']];

  return (
    <div className="min-h-full bg-white font-sans text-gray-900">
      <header className="sticky top-12 z-30 bg-gray-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <button onClick={() => go('home')} className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded" style={{ background: Y }}><LuHardHat className="text-gray-950" /></span><span className="font-display text-lg font-bold uppercase tracking-wide">Apex<span style={{ color: Y }}>Build</span></span></button>
          <nav className="hidden gap-6 text-sm font-semibold uppercase tracking-wider md:flex">
            {links.slice(0, 4).map(([k, l]) => <button key={k} onClick={() => go(k)} className={cx('hover:text-yellow-400', page === k && 'text-yellow-400')}>{l}</button>)}
            <button onClick={() => go('inbox')} className={cx('flex items-center gap-1 hover:text-yellow-400', page === 'inbox' && 'text-yellow-400')}><LuInbox /> {quotes.length}</button>
          </nav>
          <button onClick={() => go('quote')} className="hidden rounded px-4 py-2 text-sm font-bold uppercase text-gray-950 md:block" style={{ background: Y }}>Request a Quote</button>
          <button className="md:hidden" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <LuX className="h-6 w-6" /> : <LuMenu className="h-6 w-6" />}</button>
        </div>
        {menu && <div className="border-t border-white/10 px-5 pb-4 md:hidden">{[...links, ['inbox', `Quote inbox (${quotes.length})`]].map(([k, l]) => <button key={k} onClick={() => go(k)} className="block w-full py-3 text-left font-semibold uppercase">{l}</button>)}</div>}
      </header>

      {page === 'home' && (
        <>
          <section className="relative overflow-hidden bg-gray-950 text-white">
            <Skyline seed={2} className="absolute inset-0 h-full w-full opacity-40" />
            <div className="relative mx-auto max-w-6xl px-5 py-24 sm:py-32">
              <p className="text-sm font-bold uppercase tracking-[0.3em]" style={{ color: Y }}>Engineering · Construction · Infrastructure</p>
              <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold uppercase leading-[1.05] sm:text-6xl">We build what East Africa runs on.</h1>
              <p className="mt-6 max-w-xl text-lg text-gray-300">Commercial buildings, roads and water infrastructure — delivered safely, on budget and on programme.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => go('quote')} className="flex items-center gap-2 rounded px-6 py-3.5 font-bold uppercase text-gray-950" style={{ background: Y }}>Request a Quote <LuArrowRight /></button>
                <button onClick={() => go('projects')} className="rounded border border-white/30 px-6 py-3.5 font-bold uppercase">Our Projects</button>
              </div>
            </div>
          </section>
          <section className="border-b border-gray-200 bg-gray-50">
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-10 text-center md:grid-cols-4">
              {[['18+', 'Years experience'], ['240+', 'Projects delivered'], ['NCA 1', 'Contractor class'], ['ISO 45001', 'Safety system']].map(([v, k]) => <div key={k}><p className="font-display text-3xl font-bold">{v}</p><p className="mt-1 text-sm uppercase tracking-wider text-gray-500">{k}</p></div>)}
            </div>
            <p className="pb-4 text-center text-[11px] text-gray-400">Fictional company — figures are sample content for this demo.</p>
          </section>
          <section className="mx-auto max-w-6xl px-5 py-20">
            <h2 className="font-display text-3xl font-bold uppercase">What we do</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">{SERVICES.slice(0, 3).map((s) => <ServiceCard key={s.t} s={s} />)}</div>
            <button onClick={() => go('services')} className="mt-8 flex items-center gap-1 font-bold uppercase" style={{ color: '#a16207' }}>All services <LuChevronRight /></button>
          </section>
          <section className="bg-gray-950 py-20 text-white">
            <div className="mx-auto max-w-6xl px-5">
              <h2 className="font-display text-3xl font-bold uppercase">Featured projects</h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">{PROJECTS.slice(0, 3).map((p) => <ProjectCard key={p.id} p={p} onOpen={() => go('projects')} dark />)}</div>
            </div>
          </section>
          <section className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-2">
            <div>
              <h2 className="font-display text-3xl font-bold uppercase">Safety. Quality. Delivery.</h2>
              <ul className="mt-6 space-y-4 text-gray-700">{[[LuShieldCheck, 'Zero-harm safety culture with daily toolbox talks'], [LuClock, 'Programme-driven delivery with weekly client reporting'], [LuRuler, 'In-house design, QS and quality assurance teams']].map(([I, t]) => <li key={t} className="flex gap-3"><I className="mt-0.5 h-5 w-5 shrink-0" style={{ color: '#a16207' }} />{t}</li>)}</ul>
            </div>
            <div className="rounded-lg p-8" style={{ background: Y }}>
              <p className="font-display text-2xl font-bold uppercase text-gray-950">Planning a project?</p>
              <p className="mt-2 text-gray-900">Get a detailed quotation from our estimating team.</p>
              <button onClick={() => go('quote')} className="mt-6 rounded bg-gray-950 px-6 py-3 font-bold uppercase text-white">Start your quote</button>
            </div>
          </section>
        </>
      )}

      {page === 'services' && (
        <PageWrap title="Our Services" sub="End-to-end construction and engineering capability.">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{SERVICES.map((s) => <ServiceCard key={s.t} s={s} />)}</div>
        </PageWrap>
      )}
      {page === 'projects' && <Projects interact={interact} />}
      {page === 'team' && (
        <PageWrap title="Leadership Team" sub="Registered engineers, architects and quantity surveyors.">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map(([n, r], i) => (
              <div key={n} className="overflow-hidden rounded-lg border border-gray-200">
                <div className="grid aspect-square place-items-center bg-gray-900 font-display text-5xl font-bold" style={{ color: Y, background: `linear-gradient(135deg, #111827, hsl(${i * 60 + 200} 20% 25%))` }}>{n.split(' ').slice(-2).map((x) => x[0]).join('')}</div>
                <div className="p-4"><p className="font-bold">{n}</p><p className="text-sm text-gray-500">{r}</p></div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-gray-400">Fictional people for demonstration purposes.</p>
        </PageWrap>
      )}
      {page === 'quote' && <Quote onSubmit={(q) => { setQuotes((x) => [q, ...x]); interact('quote_submitted'); }} />}
      {page === 'inbox' && (
        <PageWrap title="Quote inbox" sub="What the ApexBuild team would see — in a live build, this is a secure admin area with email alerts.">
          {quotes.length === 0 ? <p className="rounded-lg border border-dashed p-10 text-center text-gray-500">No quote requests yet. <button className="underline" onClick={() => go('quote')}>Submit one</button>.</p> : (
            <div className="space-y-3">{quotes.map((q) => <div key={q.id} className="rounded-lg border border-gray-200 p-5"><div className="flex flex-wrap justify-between gap-2"><b>{q.name} · {q.company || 'Individual'}</b><span className="text-sm text-gray-500">{new Date(q.at).toLocaleString()}</span></div><p className="mt-1 text-sm text-gray-600">{q.type} · {q.location} · {q.size} · {q.timeline} · {q.budget}</p><p className="mt-2 text-sm">{q.details}</p></div>)}</div>
          )}
        </PageWrap>
      )}

      <footer className="bg-gray-950 text-gray-400">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-sm md:grid-cols-3">
          <div><p className="font-display text-lg font-bold uppercase text-white">Apex<span style={{ color: Y }}>Build</span></p><p className="mt-2">Engineering Ltd · fictional demo company</p></div>
          <div className="space-y-2"><p className="flex items-center gap-2"><LuPhone /> +254 700 000 000</p><p className="flex items-center gap-2"><LuMail /> projects@apexbuild.example</p><p className="flex items-center gap-2"><LuMapPin /> Mombasa Road, Nairobi</p></div>
          <div><button onClick={() => go('quote')} className="rounded px-5 py-2.5 font-bold uppercase text-gray-950" style={{ background: Y }}>Request a Quote</button></div>
        </div>
      </footer>
    </div>
  );
}

function PageWrap({ title, sub, children }) {
  return (
    <>
      <section className="bg-gray-950 py-16 text-white"><div className="mx-auto max-w-6xl px-5"><h1 className="font-display text-4xl font-bold uppercase">{title}</h1><p className="mt-3 text-gray-400">{sub}</p></div></section>
      <section className="mx-auto max-w-6xl px-5 py-14">{children}</section>
    </>
  );
}

function ServiceCard({ s }) {
  const I = s.icon;
  return <div className="rounded-lg border border-gray-200 p-6 transition hover:border-yellow-500 hover:shadow-lg"><I className="h-8 w-8" style={{ color: '#a16207' }} /><h3 className="mt-4 text-lg font-bold">{s.t}</h3><p className="mt-2 text-sm text-gray-600">{s.d}</p></div>;
}

function ProjectCard({ p, onOpen, dark }) {
  return (
    <button onClick={onOpen} className={cx('group overflow-hidden rounded-lg text-left', dark ? 'bg-gray-900' : 'border border-gray-200 bg-white')} data-testid="project-card">
      <div className="overflow-hidden"><Skyline seed={p.seed} className="aspect-[4/3] w-full transition duration-500 group-hover:scale-105" /></div>
      <div className="p-5"><p className="text-xs font-bold uppercase tracking-wider" style={{ color: dark ? Y : '#a16207' }}>{p.sector} · {p.loc}</p><p className="mt-1 text-lg font-bold">{p.name}</p><p className={cx('mt-1 text-sm', dark ? 'text-gray-400' : 'text-gray-500')}>{p.size} · {p.year}</p></div>
    </button>
  );
}

function Projects({ interact }) {
  const [sector, setSector] = useState('All');
  const [open, setOpen] = useState(null);
  const list = PROJECTS.filter((p) => sector === 'All' || p.sector === sector);
  return (
    <PageWrap title="Projects" sub="A selection of recent work across Kenya.">
      <div className="mb-8 flex flex-wrap gap-2">
        {['All', 'Commercial', 'Industrial', 'Infrastructure', 'Residential'].map((s) => <button key={s} onClick={() => { setSector(s); interact('filter_projects'); }} className={cx('rounded px-4 py-2 text-sm font-bold uppercase', sector === s ? 'bg-gray-950 text-white' : 'bg-gray-100')}>{s}</button>)}
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProjectCard key={p.id} p={p} onOpen={() => { setOpen(p); interact('open_project'); }} />)}</div>
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4" onClick={() => setOpen(null)}>
          <div className="w-full max-w-2xl overflow-hidden rounded-lg bg-white" onClick={(e) => e.stopPropagation()}>
            <Skyline seed={open.seed} className="aspect-[16/8] w-full" />
            <div className="p-6">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#a16207' }}>{open.sector} · {open.loc} · {open.year}</p>
              <h2 className="mt-1 font-display text-2xl font-bold">{open.name}</h2>
              <p className="mt-3 text-gray-600">{open.d}</p>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-sm"><div><dt className="text-gray-500">Size</dt><dd className="font-bold">{open.size}</dd></div><div><dt className="text-gray-500">Completed</dt><dd className="font-bold">{open.year}</dd></div><div><dt className="text-gray-500">Location</dt><dd className="font-bold">{open.loc}</dd></div></dl>
              <button onClick={() => setOpen(null)} className="mt-6 rounded bg-gray-950 px-5 py-2.5 font-bold uppercase text-white">Close</button>
            </div>
          </div>
        </div>
      )}
    </PageWrap>
  );
}

function Quote({ onSubmit }) {
  const { money: m } = useDemo();
  // International investors and diaspora clients see budgets in USD.
  const budgets = m.intl ? ['Under $100k', '$100k – $500k', '$500k – $2M', 'Above $2M'] : ['Under KES 10M', 'KES 10M – 50M', 'KES 50M – 200M', 'Above KES 200M'];
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ type: 'Commercial building', location: 'Nairobi', size: '', timeline: '3–6 months', budget: '', details: '', name: '', company: '', email: '', phone: '' });
  const [done, setDone] = useState(false);
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  if (done) return <PageWrap title="Thank you" sub="Quote request received."><div className="flex items-start gap-4 rounded-lg border border-gray-200 p-6"><LuCircleCheck className="h-8 w-8 shrink-0 text-green-600" /><div><p className="font-bold">Our estimating team will contact you within 2 business days.</p><p className="mt-1 text-sm text-gray-600">In a live build, this request would be emailed to the team, stored securely and tracked as a lead conversion.</p></div></div></PageWrap>;
  return (
    <PageWrap title="Request a Quote" sub="Three quick steps — it takes about two minutes.">
      <div className="mx-auto max-w-2xl">
        <ol className="mb-8 grid grid-cols-3 gap-2 text-center text-xs font-bold uppercase">
          {['Project', 'Scope', 'Contact'].map((t, i) => <li key={t} className="rounded py-2" style={{ background: step > i ? Y : '#f3f4f6' }}>{i + 1}. {t}</li>)}
        </ol>
        <form onSubmit={(e) => { e.preventDefault(); if (step < 3) setStep(step + 1); else { onSubmit({ ...f, budget: budgets.includes(f.budget) ? f.budget : budgets[1], id: Date.now(), at: new Date().toISOString() }); setDone(true); } }} className="space-y-4">
          {step === 1 && (
            <>
              <label className="block text-sm font-semibold">Project type<select className="field mt-1" value={f.type} onChange={s('type')}>{['Commercial building', 'Residential development', 'Industrial facility', 'Road / civil works', 'Water & sanitation', 'Renovation / fit-out'].map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="block text-sm font-semibold">Location<input className="field mt-1" value={f.location} onChange={s('location')} required /></label>
            </>
          )}
          {step === 2 && (
            <>
              <label className="block text-sm font-semibold">Approximate size<input className="field mt-1" placeholder="e.g. 2,000 m² or 3 km" value={f.size} onChange={s('size')} required /></label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">Timeline<select className="field mt-1" value={f.timeline} onChange={s('timeline')}>{['Under 3 months', '3–6 months', '6–12 months', '12+ months'].map((x) => <option key={x}>{x}</option>)}</select></label>
                <label className="block text-sm font-semibold">Budget<select className="field mt-1" value={budgets.includes(f.budget) ? f.budget : budgets[1]} onChange={s('budget')}>{budgets.map((x) => <option key={x}>{x}</option>)}</select></label>
              </div>
              <label className="block text-sm font-semibold">Project details<textarea className="field mt-1" rows={4} value={f.details} onChange={s('details')} placeholder="Describe the scope, drawings available, special requirements…" required /></label>
            </>
          )}
          {step === 3 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">Name<input className="field mt-1" value={f.name} onChange={s('name')} required /></label>
              <label className="block text-sm font-semibold">Company<input className="field mt-1" value={f.company} onChange={s('company')} /></label>
              <label className="block text-sm font-semibold">Email<input type="email" className="field mt-1" value={f.email} onChange={s('email')} required /></label>
              <label className="block text-sm font-semibold">Phone<input className="field mt-1" value={f.phone} onChange={s('phone')} required /></label>
            </div>
          )}
          <div className="flex justify-between pt-2">
            {step > 1 ? <button type="button" onClick={() => setStep(step - 1)} className="rounded border px-5 py-3 font-bold uppercase">Back</button> : <span />}
            <button className="rounded px-6 py-3 font-bold uppercase text-gray-950" style={{ background: Y }} data-testid="quote-next">{step < 3 ? 'Continue' : 'Submit request'}</button>
          </div>
        </form>
      </div>
    </PageWrap>
  );
}
