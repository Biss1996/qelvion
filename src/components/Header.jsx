import { useEffect, useState } from 'react';
import { LuMenu, LuX, LuChevronDown, LuArrowRight } from 'react-icons/lu';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import { Link, NavLink, useRouter } from '../lib/router.jsx';
import { services } from '../content/services.js';
import { nav } from '../content/site.js';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const { pathname } = useRouter();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); setMega(false); }, [pathname]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || open ? 'bg-midnight/90 shadow-lg shadow-black/10 backdrop-blur-xl' : 'bg-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-ink">Skip to content</a>
      <div className="container-q flex h-[72px] items-center justify-between gap-6">
        <Link to="/" aria-label="Qelvion Technologies home"><Logo /></Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          <div className="relative" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
            <button
              className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-white/80 transition hover:text-white"
              aria-expanded={mega} aria-haspopup="true" onClick={() => setMega((v) => !v)}
            >
              Services <LuChevronDown className={`h-4 w-4 transition ${mega ? 'rotate-180' : ''}`} />
            </button>
            {mega && (
              <div className="absolute left-1/2 top-full w-[720px] -translate-x-1/2 pt-3">
                <div className="grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-navy/95 p-3 shadow-2xl backdrop-blur-xl">
                  {services.map((s) => (
                    <Link key={s.slug} to={`/services/${s.slug}`} className="group flex gap-3 rounded-xl p-3 transition hover:bg-white/5">
                      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-electric/15 text-cyan"><Icon name={s.icon} className="h-[18px] w-[18px]" /></span>
                      <span>
                        <span className="block text-sm font-semibold text-white group-hover:text-cyan">{s.name}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-slate-q">{s.short}</span>
                      </span>
                    </Link>
                  ))}
                  <Link to="/services" className="col-span-2 mt-1 flex items-center justify-between rounded-xl bg-electric/10 px-4 py-3 text-sm font-semibold text-cyan hover:bg-electric/20">
                    View all services <LuArrowRight />
                  </Link>
                </div>
              </div>
            )}
          </div>
          {nav.slice(1).map((n) => (
            <NavLink key={n.to} to={n.to} className="rounded-lg px-3 py-2 text-sm font-medium text-white/80 transition hover:text-white" activeClassName="!text-white">
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/demos" className="btn-ghost !py-2.5">Explore Live Demos</Link>
          <Link to="/contact" className="btn-primary !py-2.5">Get a Project Quote</Link>
        </div>

        <button className="grid h-11 w-11 place-items-center rounded-xl text-white lg:hidden" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <LuX className="h-6 w-6" /> : <LuMenu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="h-[calc(100dvh-72px)] overflow-y-auto border-t border-white/10 bg-midnight px-5 pb-10 pt-4 lg:hidden">
          <p className="px-1 pb-2 text-xs font-semibold uppercase tracking-widest text-slate-q">Services</p>
          <div className="grid gap-1">
            {services.map((s) => (
              <Link key={s.slug} to={`/services/${s.slug}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-[15px] text-white/90 active:bg-white/5">
                <Icon name={s.icon} className="h-4 w-4 text-cyan" /> {s.name}
              </Link>
            ))}
          </div>
          <div className="my-4 h-px bg-white/10" />
          {nav.slice(1).map((n) => (
            <Link key={n.to} to={n.to} className="block rounded-xl px-2 py-3 text-base font-medium text-white">{n.label}</Link>
          ))}
          <Link to="/contact" className="block rounded-xl px-2 py-3 text-base font-medium text-white">Contact</Link>
          <div className="mt-6 grid gap-3">
            <Link to="/contact" className="btn-primary w-full !py-3.5">Request a Free Consultation</Link>
            <Link to="/demos" className="btn-ghost w-full !py-3.5">Explore Live Demos</Link>
          </div>
        </div>
      )}
    </header>
  );
}
