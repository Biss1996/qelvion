import { LuMail, LuMapPin, LuPhone, LuClock } from 'react-icons/lu';
import Logo from './Logo.jsx';
import { Link } from '../lib/router.jsx';
import { services } from '../content/services.js';
import { demos } from '../content/demos.js';
import { markets } from '../content/markets.js';
import { site } from '../content/site.js';
import { env } from '../lib/env.js';

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-midnight text-slate-q">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
      <div className="container-q relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">{site.description}</p>
          <ul className="mt-6 space-y-2.5 text-sm">
            <li className="flex items-center gap-2.5"><LuMail className="text-cyan" /> <a className="hover:text-white" href={`mailto:${env.contactEmail}`}>{env.contactEmail}</a></li>
            <li className="flex items-center gap-2.5"><LuPhone className="text-cyan" /> <a className="hover:text-white" href={`tel:+${env.whatsappKE}`}>{env.phoneDisplay}</a></li>
            <li className="flex items-center gap-2.5"><LuMapPin className="text-cyan" /> {site.location} · Serving clients worldwide</li>
            <li className="flex items-center gap-2.5"><LuClock className="text-cyan" /> {site.hours}</li>
          </ul>
        </div>
        <FooterCol title="Services" links={services.map((s) => ({ to: `/services/${s.slug}`, label: s.name.replace('Professional ', '') }))} />
        <FooterCol title="Demo Lab" links={[{ to: '/demos', label: 'All demos' }, ...demos.map((d) => ({ to: `/demos/${d.slug}`, label: d.name }))]} />
        <FooterCol
          title="Solutions"
          links={[{ to: '/mpesa-integration', label: 'M-Pesa Integration' }, ...markets.map((m) => ({ to: `/solutions/${m.slug}`, label: m.title }))]}
        />
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-q flex flex-col gap-3 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Qelvion Technologies. {site.tagline}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link to="/about" className="hover:text-white">About</Link>
            <Link to="/contact" className="hover:text-white">Contact</Link>
            <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <button className="hover:text-white" onClick={() => window.dispatchEvent(new Event('q-open-consent'))}>Cookie settings</button>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }) {
  return (
    <div>
      <p className="font-display text-sm font-semibold text-white">{title}</p>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.to}><Link to={l.to} className="transition hover:text-white">{l.label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
