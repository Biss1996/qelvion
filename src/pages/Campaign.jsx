import { LuArrowRight, LuPlay } from 'react-icons/lu';
import { Link, useQuery } from '../lib/router.jsx';
import { useSeo } from '../lib/seo.js';
import { campaignBySlug } from '../content/campaigns.js';
import { demoBySlug } from '../content/demos.js';
import { serviceBySlug } from '../content/services.js';
import { principles, process } from '../content/site.js';
import Logo from '../components/Logo.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { DemoVideo, Check, FAQ } from '../components/ui.jsx';
import { WhatsAppLink } from '../components/WhatsApp.jsx';
import NotFound from './NotFound.jsx';

/**
 * Paid-campaign landing page template. One goal: the enquiry form.
 * Match the ad: /lp/<slug>?v=<variant>&utm_source=...  (variant swaps the headline + subheadline)
 * Minimal navigation (logo only) to keep attention on the offer. Pages are noindex to avoid duplicate content.
 */
export default function CampaignPage({ slug }) {
  const c = campaignBySlug[slug];
  const q = useQuery();
  const v = c?.variants?.[q.get('v')] || {};
  useSeo({ title: c ? (v.headline || c.headline) : 'Not found', description: c ? (v.sub || c.sub) : '', path: `/lp/${slug}`, noindex: true });
  if (!c) return <NotFound />;
  const demo = demoBySlug[c.demo];
  const svc = serviceBySlug[c.service];
  const variant = q.get('v') || 'default';

  return (
    <div className="min-h-screen bg-cloud">
      <section className="relative overflow-hidden bg-midnight pb-16 text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-50" />
        <div className="pointer-events-none absolute -top-32 right-0 h-[420px] w-[620px] rounded-full bg-electric/25 blur-[120px]" />
        <div className="container-q relative flex h-[72px] items-center justify-between">
          <Logo />
          <WhatsAppLink location="lp_header" message={`Hello Qoda, I saw your ad about ${svc.name}.`} className="btn-ghost !py-2 text-sm">WhatsApp us</WhatsAppLink>
        </div>
        <div className="container-q relative mt-8 grid gap-10 lg:mt-14 lg:grid-cols-[1.1fr_1fr]">
          <div className="animate-fade-up">
            <span className="eyebrow-dark">{svc.name}</span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.08] sm:text-5xl">{v.headline || c.headline}</h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-q">{v.sub || c.sub}</p>
            <ul className="mt-7 grid gap-3 text-white/85 sm:grid-cols-2">{c.bullets.map((b) => <Check key={b} dark>{b}</Check>)}</ul>
            <div className="mt-8 hidden lg:block">
              <DemoVideo slug={demo.slug} title={demo.name} className="glow" />
              <Link to={`/demos/${demo.slug}/app`} className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-cyan"><LuPlay /> Try the live {demo.name} demo</Link>
            </div>
          </div>
          <div className="rounded-3xl bg-white p-6 text-ink shadow-2xl sm:p-8" id="form">
            <p className="text-sm font-semibold uppercase tracking-widest text-electric">Free consultation</p>
            <h2 className="mt-2 text-2xl font-bold">{c.cta}</h2>
            <p className="mt-1 text-sm text-slate-600">No obligation. Written proposal after a short call.</p>
            <div className="mt-6"><EnquiryForm service={c.service} source={`lp:${c.slug}:${variant}`} submitLabel={c.cta} compact intent="quote" /></div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:hidden">
        <div className="container-q">
          <DemoVideo slug={demo.slug} title={demo.name} />
          <Link to={`/demos/${demo.slug}/app`} className="btn-outline mt-4 w-full">Try the live {demo.name} demo</Link>
        </div>
      </section>

      <section className="py-16">
        <div className="container-q">
          <h2 className="text-center text-3xl font-bold">Why businesses choose Qoda</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p) => <div key={p.t} className="card p-6"><h3 className="font-semibold">{p.t}</h3><p className="mt-2 text-sm text-slate-600">{p.d}</p></div>)}
          </div>
          <ol className="mt-12 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {process.map((p, i) => <li key={p.t} className="rounded-xl border border-ink/8 bg-white p-4 text-sm"><span className="font-display font-bold text-electric">{i + 1}.</span> <b>{p.t}</b></li>)}
          </ol>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-q max-w-3xl">
          <FAQ faqs={svc.faqs.slice(0, 3)} />
          <div className="mt-10 text-center">
            <a href="#form" className="btn-primary !px-7 !py-4 text-base">{c.cta} <LuArrowRight /></a>
          </div>
        </div>
      </section>
      <footer className="border-t border-ink/8 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Qoda Technologies · <Link to="/privacy" className="underline">Privacy</Link> · <Link to="/terms" className="underline">Terms</Link> · <Link to="/" className="underline">qodatechnologies.com</Link>
      </footer>
    </div>
  );
}
