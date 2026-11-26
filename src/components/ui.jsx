import { useRef, useState } from 'react';
import { LuChevronDown, LuArrowRight, LuChevronRight, LuPlay, LuMessageCircle, LuX } from 'react-icons/lu';
import { Link } from '../lib/router.jsx';
import { WhatsAppLink } from './WhatsApp.jsx';
import { detectRegion } from '../demos/money.js';

// Demos with a separate international recording (USD, card checkout).
const INTL_VIDEOS = new Set(['commerce', 'suite', 'taskpilot', 'mobile', 'flowsync']);
const videoName = (slug) => {
  let r = 'KE';
  try { r = localStorage.getItem('qdemo-region') || detectRegion(); } catch { /* ignore */ }
  return r === 'INTL' && INTL_VIDEOS.has(slug) ? `${slug}-intl` : slug;
};

export function SectionHeading({ eyebrow, title, intro, dark = false, center = false, className = '' }) {
  return (
    <div className={`${center ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      {eyebrow && <span className={dark ? 'eyebrow-dark' : 'eyebrow'}>{eyebrow}</span>}
      <h2 className={`mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.75rem] ${dark ? 'text-white' : 'text-ink'}`}>{title}</h2>
      {intro && <p className={`mt-4 text-base leading-relaxed sm:text-lg ${dark ? 'text-slate-q' : 'text-slate-600'}`}>{intro}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, intro, children, crumbs }) {
  return (
    <section className="relative overflow-hidden bg-midnight pb-16 pt-32 text-white sm:pb-20 sm:pt-40">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[880px] -translate-x-1/2 rounded-full bg-electric/25 blur-[120px]" />
      <div className="container-q relative">
        {crumbs && <Breadcrumbs items={crumbs} />}
        {eyebrow && <span className="eyebrow-dark mt-6">{eyebrow}</span>}
        <h1 className="mt-5 max-w-4xl text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-q">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-q">
        {items.map((it, i) => (
          <li key={it.path} className="flex items-center gap-1.5">
            {i > 0 && <LuChevronRight className="h-3.5 w-3.5 opacity-60" />}
            {i < items.length - 1 ? <Link to={it.path} className="hover:text-white">{it.name}</Link> : <span className="text-white/90" aria-current="page">{it.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function FAQ({ faqs, dark = false }) {
  const [open, setOpen] = useState(0);
  return (
    <div className={`divide-y rounded-2xl border ${dark ? 'divide-white/10 border-white/10' : 'divide-ink/8 border-ink/8 bg-white'}`}>
      {faqs.map((f, i) => (
        <div key={f.q}>
          <h3>
            <button className={`flex w-full items-center justify-between gap-6 px-5 py-5 text-left font-display text-base font-semibold sm:px-6 sm:text-lg ${dark ? 'text-white' : 'text-ink'}`} aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              {f.q}
              <LuChevronDown className={`h-5 w-5 shrink-0 transition ${open === i ? 'rotate-180 text-electric' : 'opacity-50'}`} />
            </button>
          </h3>
          {open === i && <p className={`px-5 pb-6 leading-relaxed sm:px-6 ${dark ? 'text-slate-q' : 'text-slate-600'}`}>{f.a}</p>}
        </div>
      ))}
    </div>
  );
}

export function CTABand({ title = 'Have a project in mind?', text = 'Book a free consultation. We’ll listen, ask the right questions and send a clear written proposal — no obligation.', service }) {
  const q = service ? `?service=${service}` : '';
  return (
    <section className="relative overflow-hidden bg-midnight py-20 text-white sm:py-24">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-50" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-[420px] w-[620px] rounded-full bg-cyan/15 blur-[120px]" />
      <div className="container-q relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg text-slate-q">{text}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link to={`/contact${q}`} className="btn-primary !px-6 !py-4 text-base">Request a Free Consultation <LuArrowRight /></Link>
          <WhatsAppLink location="cta_band" className="btn-ghost !px-6 !py-4 text-base"><LuMessageCircle /> Talk to Our Team</WhatsAppLink>
        </div>
      </div>
    </section>
  );
}

/** Demo preview video: shows poster, plays muted loop on hover / when tapped. Lazy-loads the video file. */
export function DemoVideo({ slug, title, className = '', autoPlay = false, rounded = 'rounded-2xl' }) {
  const ref = useRef(null);
  const [active, setActive] = useState(autoPlay);
  const [name] = useState(() => videoName(slug));
  const play = () => { setActive(true); requestAnimationFrame(() => ref.current?.play().catch(() => {})); };
  const stop = () => { if (!autoPlay) ref.current?.pause(); };
  return (
    <div className={`group relative aspect-video overflow-hidden bg-navy ${rounded} ${className}`} onMouseEnter={play} onMouseLeave={stop} onFocus={play}>
      <video
        ref={ref}
        className="h-full w-full object-cover"
        poster={`/media/demos/${name}.jpg`}
        src={active ? `/media/demos/${name}.mp4` : undefined}
        muted loop playsInline autoPlay={autoPlay}
        preload="none"
        aria-label={`${title} preview video`}
        width="1280" height="720"
      />
      {!active && (
        <button onClick={play} className="absolute inset-0 grid place-items-center bg-midnight/10 transition group-hover:bg-midnight/0" aria-label={`Play ${title} preview`}>
          <span className="grid h-14 w-14 place-items-center rounded-full bg-white/95 text-electric shadow-xl transition group-hover:scale-110"><LuPlay className="ml-0.5 h-6 w-6" /></span>
        </button>
      )}
    </div>
  );
}

export function Check({ children, dark = false }) {
  return (
    <li className="flex items-start gap-3">
      <span className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full ${dark ? 'bg-cyan/15 text-cyan' : 'bg-electric/10 text-electric'}`}>
        <svg viewBox="0 0 20 20" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3"><path d="m4 10.5 4 4 8-9" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <span>{children}</span>
    </li>
  );
}

/** Opens the full Demo Lab showreel (all six demos with title cards) in a modal player. */
export function ShowreelButton({ className = 'btn-ghost' }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className={className}><LuPlay /> Watch the showreel (3 min)</button>
      {open && (
        <div className="fixed inset-0 z-[95] grid place-items-center bg-black/80 p-4 backdrop-blur" onClick={() => setOpen(false)} role="dialog" aria-label="Demo Lab showreel">
          <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setOpen(false)} className="mb-3 ml-auto flex items-center gap-1.5 text-sm text-white/80 hover:text-white"><LuX /> Close</button>
            <video className="aspect-video w-full rounded-2xl bg-black shadow-2xl" src="/media/demos/showreel.mp4" poster="/media/demos/showreel.jpg" controls autoPlay playsInline />
          </div>
        </div>
      )}
    </>
  );
}
