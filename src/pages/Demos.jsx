import { LuArrowRight, LuFlaskConical, LuRotateCcw, LuShieldCheck, LuMonitorSmartphone, LuMousePointerClick, LuGlobe } from 'react-icons/lu';
import { Link } from '../lib/router.jsx';
import { useReveal } from '../lib/hooks.js';
import { useSeo, breadcrumbLd } from '../lib/seo.js';
import { track } from '../lib/tracking.js';
import { demos, demoBySlug } from '../content/demos.js';
import { serviceBySlug } from '../content/services.js';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { PageHero, SectionHeading, DemoVideo, Check, ShowreelButton } from '../components/ui.jsx';
import NotFound from './NotFound.jsx';

export function DemoLab() {
  const ref = useReveal();
  useSeo({
    title: 'Demo Lab — Interactive Software Demos',
    description: 'Try six working applications built by Qelvion Technologies: e-commerce with M-Pesa checkout, ERP/CRM, SaaS project management, mobile app, workflow automation and a corporate website.',
    path: '/demos',
    jsonLd: breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Demo Lab', path: '/demos' }]),
  });
  return (
    <div ref={ref}>
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'Demo Lab', path: '/demos' }]} eyebrow="Demo Lab" title="Working software, not screenshots" intro="Every demo below is a functional application with realistic sample data. Use them as you would the real thing — everything runs in a safe sandbox and can be reset at any time.">
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="#demos" className="btn-primary !px-6 !py-4 text-base">Browse the demos</a>
          <ShowreelButton className="btn-ghost !px-6 !py-4 text-base" />
        </div>
        <div className="mt-10 grid max-w-5xl grid-cols-2 gap-3 text-sm text-white/80 lg:grid-cols-5">
          {[[LuMousePointerClick, 'Fully interactive'], [LuMonitorSmartphone, 'Mobile, tablet & desktop'], [LuShieldCheck, 'No real payments or data'], [LuRotateCcw, 'One-click reset'], [LuGlobe, 'Kenya (KES · M-Pesa) & international (USD · card)']].map(([I, t]) => (
            <div key={t} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3"><I className="h-4 w-4 shrink-0 text-cyan" /> {t}</div>
          ))}
        </div>
      </PageHero>
      <section className="py-20" id="demos">
        <div className="container-q grid gap-8 md:grid-cols-2">
          {demos.map((d) => (
            <article key={d.slug} className="reveal card overflow-hidden">
              <DemoVideo slug={d.slug} title={d.name} rounded="rounded-none" />
              <div className="p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: `${d.accent}1A`, color: d.accent }}>{d.category}</span>
                  <Link to={`/services/${d.service}`} className="text-xs font-medium text-slate-500 hover:text-electric">{serviceBySlug[d.service].name} →</Link>
                </div>
                <h2 className="mt-4 text-2xl font-bold">{d.name}</h2>
                <p className="mt-2 text-slate-600">{d.tagline}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {d.features.slice(0, 5).map((f) => <li key={f} className="rounded-lg bg-cloud px-2.5 py-1 text-xs font-medium text-slate-600">{f}</li>)}
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to={`/demos/${d.slug}/app`} className="btn-primary">Launch demo <LuArrowRight /></Link>
                  <Link to={`/demos/${d.slug}`} className="btn-outline">Details & walkthrough</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="border-t border-ink/5 bg-white py-20">
        <div className="container-q grid items-center gap-12 lg:grid-cols-2">
          <SectionHeading eyebrow="Build something similar" title="Like what you see? Let’s build yours." intro="Each demo is a starting point. Your version is designed around your brand, your processes and your customers — and you own it." />
          <div className="card p-6 sm:p-8"><EnquiryForm source="demo-lab" submitLabel="Build My Solution" /></div>
        </div>
      </section>
    </div>
  );
}

export function DemoDetail({ slug }) {
  const d = demoBySlug[slug];
  const ref = useReveal();
  useSeo({
    title: d ? `${d.name} — ${d.category} Demo` : 'Demo not found',
    description: d ? `${d.tagline} Try the interactive ${d.name} demo by Qelvion Technologies.` : '',
    path: `/demos/${slug}`,
    noindex: !d,
    jsonLd: d ? breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Demo Lab', path: '/demos' }, { name: d.name, path: `/demos/${d.slug}` }]) : null,
  });
  if (!d) return <NotFound />;
  const svc = serviceBySlug[d.service];
  return (
    <div ref={ref}>
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'Demo Lab', path: '/demos' }, { name: d.name, path: `/demos/${d.slug}` }]} eyebrow={`${d.category} demo`} title={d.name} intro={d.tagline}>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link to={`/demos/${d.slug}/app`} className="btn-primary !px-6 !py-4 text-base">Launch interactive demo <LuArrowRight /></Link>
          <a href="#build" className="btn-ghost !px-6 !py-4 text-base" onClick={() => track('demo_cta_click', { demo: d.slug, location: 'detail_hero' })}>Build Something Similar</a>
        </div>
      </PageHero>
      <section className="py-16 sm:py-20">
        <div className="container-q grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <DemoVideo slug={d.slug} title={d.name} className="glow" />
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500"><LuFlaskConical /> Preview recording of the live demo. Launch it to try everything yourself.</p>
          </div>
          <div className="space-y-6">
            <div className="card p-6">
              <h2 className="text-lg font-semibold">What you can do</h2>
              <ul className="mt-4 space-y-2.5 text-slate-700">{d.features.map((f) => <Check key={f}>{f}</Check>)}</ul>
            </div>
            <div className="card p-6">
              <h2 className="text-lg font-semibold">Try this</h2>
              <ol className="mt-4 space-y-3 text-slate-700">
                {d.tryThis.map((t, i) => <li key={t} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-electric/10 text-xs font-bold text-electric">{i + 1}</span>{t}</li>)}
              </ol>
            </div>
          </div>
        </div>
      </section>
      <section id="build" className="relative overflow-hidden bg-midnight py-20 text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
        <div className="container-q relative grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading dark eyebrow="Build Something Similar" title={`Want a ${d.category.toLowerCase()} like ${d.name}?`} intro={svc.intro} />
            <Link to={`/services/${svc.slug}`} className="btn-ghost mt-8">About our {svc.name.toLowerCase()} service <LuArrowRight /></Link>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <EnquiryForm dark service={svc.slug} demo={d.slug} source={`demo:${d.slug}`} submitLabel="Build Something Similar" />
          </div>
        </div>
      </section>
    </div>
  );
}
