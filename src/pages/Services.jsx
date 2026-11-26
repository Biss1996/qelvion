import { useEffect } from 'react';
import { LuArrowRight, LuTriangleAlert, LuArrowUpRight } from 'react-icons/lu';
import { Link } from '../lib/router.jsx';
import { useReveal } from '../lib/hooks.js';
import { useSeo, breadcrumbLd, faqLd } from '../lib/seo.js';
import { track } from '../lib/tracking.js';
import { services, serviceBySlug } from '../content/services.js';
import { demoBySlug } from '../content/demos.js';
import { site } from '../content/site.js';
import Icon from '../components/Icon.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { PageHero, SectionHeading, FAQ, CTABand, DemoVideo, Check } from '../components/ui.jsx';
import NotFound from './NotFound.jsx';

export function ServicesIndex() {
  const ref = useReveal();
  useSeo({
    title: 'Software Development Services',
    description: 'Websites, e-commerce, custom web applications, SaaS, mobile apps, automation, APIs, M-Pesa payments, ERP/CRM and maintenance — delivered by Qelvion Technologies.',
    path: '/services',
    jsonLd: breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }]),
  });
  return (
    <div ref={ref}>
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }]} eyebrow="Services" title="Everything you need to build, launch and run digital products" intro="Choose a single service or let us deliver the complete solution — strategy, design, engineering, integrations and ongoing support." />
      <section className="py-20">
        <div className="container-q grid gap-5 md:grid-cols-2">
          {services.map((s) => (
            <Link key={s.slug} to={`/services/${s.slug}`} className="reveal card group flex gap-5 p-6 transition hover:border-electric/30 hover:shadow-xl sm:p-7">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyan text-white"><Icon name={s.icon} /></span>
              <span className="flex-1">
                <span className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold">{s.name}</h2>
                  <LuArrowUpRight className="mt-1 shrink-0 text-slate-400 transition group-hover:text-electric" />
                </span>
                <p className="mt-2 text-slate-600">{s.short}</p>
                {s.demo && <span className="mt-4 inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700">Live demo: {demoBySlug[s.demo].name}</span>}
              </span>
            </Link>
          ))}
        </div>
      </section>
      <CTABand />
    </div>
  );
}

export function ServicePage({ slug }) {
  const s = serviceBySlug[slug];
  const ref = useReveal();
  useEffect(() => { if (s) track('service_view', { service: s.slug }); }, [slug]); // eslint-disable-line
  useSeo({
    title: s?.seoTitle || 'Service not found',
    description: s?.seoDescription || '',
    path: `/services/${slug}`,
    noindex: !s,
    jsonLd: s ? [
      breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: s.name, path: `/services/${s.slug}` }]),
      faqLd(s.faqs),
      { '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.intro, provider: { '@type': 'Organization', name: site.name, url: site.url }, areaServed: ['KE', 'US', 'GB', 'CA'] },
    ] : null,
  });
  if (!s) return <NotFound />;
  const demo = s.demo ? demoBySlug[s.demo] : null;

  return (
    <div ref={ref}>
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: s.name, path: `/services/${s.slug}` }]} eyebrow={s.name} title={s.headline} intro={s.intro}>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a href="#enquire" className="btn-primary !px-6 !py-4 text-base">Get a Project Quote <LuArrowRight /></a>
          {demo && <Link to={`/demos/${demo.slug}/app`} className="btn-ghost !px-6 !py-4 text-base">Try the {demo.name} demo</Link>}
        </div>
      </PageHero>

      {/* Problems */}
      <section className="py-20">
        <div className="container-q grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <SectionHeading eyebrow="The problem" title="Sound familiar?" intro="These are the issues we hear most often from businesses that come to us for this service." />
          <ul className="grid gap-4 sm:grid-cols-2">
            {s.problems.map((p) => (
              <li key={p} className="reveal card flex gap-3 p-5">
                <LuTriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <span className="text-slate-700">{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-ink/5 bg-white py-20">
        <div className="container-q">
          <SectionHeading eyebrow="Features & capabilities" title="What’s included" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {s.features.map((f, i) => (
              <div key={f.t} className="reveal rounded-2xl border border-ink/8 bg-cloud p-6">
                <span className="font-display text-sm font-bold text-electric">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-lg font-semibold">{f.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo */}
      {demo && (
        <section className="relative overflow-hidden bg-midnight py-20 text-white">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
          <div className="container-q relative grid items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading dark eyebrow="Interactive demo" title={`See it working: ${demo.name}`} intro={demo.tagline} />
              <ul className="mt-6 grid gap-2 text-white/80 sm:grid-cols-2">{demo.features.slice(0, 6).map((f) => <Check key={f} dark>{f}</Check>)}</ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to={`/demos/${demo.slug}/app`} className="btn-cyan" onClick={() => track('demo_cta_click', { demo: demo.slug, location: 'service_page' })}>Launch the demo <LuArrowRight /></Link>
                <Link to={`/demos/${demo.slug}`} className="btn-ghost">Demo details</Link>
              </div>
            </div>
            <DemoVideo slug={demo.slug} title={demo.name} className="glow" />
          </div>
        </section>
      )}

      {/* Benefits & use cases */}
      <section className="py-20">
        <div className="container-q grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Benefits" title="What it means for your business" />
            <ul className="mt-8 space-y-3 text-lg text-slate-700">{s.benefits.map((b) => <Check key={b}>{b}</Check>)}</ul>
          </div>
          <div>
            <SectionHeading eyebrow="Use cases" title="Who it’s for" />
            <div className="mt-8 flex flex-wrap gap-2.5">
              {s.useCases.map((u) => <span key={u} className="rounded-full border border-ink/10 bg-white px-4 py-2 text-sm font-medium text-slate-700">{u}</span>)}
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="border-y border-ink/5 bg-white py-20">
        <div className="container-q">
          <SectionHeading eyebrow="Development process" title="How we deliver it" />
          <ol className="mt-12 grid gap-4 md:grid-cols-5">
            {s.process.map((p, i) => (
              <li key={p.t} className="reveal relative rounded-2xl border border-ink/8 bg-cloud p-5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-electric text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 font-semibold">{p.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ + Form */}
      <section className="py-20" id="enquire">
        <div className="container-q grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
            <div className="mt-8"><FAQ faqs={s.faqs} /></div>
            <div className="mt-10">
              <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">Related services</p>
              <div className="mt-4 grid gap-3">
                {s.related.map((r) => serviceBySlug[r] && (
                  <Link key={r} to={`/services/${r}`} className="group flex items-center justify-between rounded-xl border border-ink/8 bg-white px-4 py-3.5 hover:border-electric/40">
                    <span className="flex items-center gap-3"><Icon name={serviceBySlug[r].icon} className="h-4 w-4 text-electric" /> {serviceBySlug[r].name}</span>
                    <LuArrowRight className="text-slate-400 group-hover:text-electric" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="card h-fit p-6 sm:p-8 lg:sticky lg:top-24">
            <h2 className="text-2xl font-bold">Get a quote for {s.name.toLowerCase()}</h2>
            <p className="mt-2 text-slate-600">Tell us about your project — we’ll come back with questions and next steps.</p>
            <div className="mt-6"><EnquiryForm service={s.slug} source={`service:${s.slug}`} submitLabel="Get a Project Quote" intent="quote" /></div>
          </div>
        </div>
      </section>
      <CTABand service={s.slug} />
    </div>
  );
}
