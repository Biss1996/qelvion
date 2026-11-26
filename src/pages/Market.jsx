import { LuArrowRight } from 'react-icons/lu';
import { Link } from '../lib/router.jsx';
import { useReveal } from '../lib/hooks.js';
import { useSeo, breadcrumbLd, faqLd } from '../lib/seo.js';
import { marketBySlug } from '../content/markets.js';
import { demoBySlug } from '../content/demos.js';
import { serviceBySlug } from '../content/services.js';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { PageHero, SectionHeading, FAQ, DemoVideo, Check, CTABand } from '../components/ui.jsx';
import NotFound from './NotFound.jsx';

export default function MarketPage({ slug }) {
  const m = marketBySlug[slug];
  const ref = useReveal();
  useSeo({
    title: m?.seoTitle || 'Not found',
    description: m?.seoDescription || '',
    path: `/solutions/${slug}`,
    noindex: !m,
    jsonLd: m ? [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Solutions', path: '/services' }, { name: m.title, path: `/solutions/${m.slug}` }]), faqLd(m.faqs)] : null,
  });
  if (!m) return <NotFound />;
  const demo = demoBySlug[m.demo];
  const svc = serviceBySlug[m.service];
  return (
    <div ref={ref}>
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'Solutions', path: '/services' }, { name: m.title, path: `/solutions/${m.slug}` }]} eyebrow={m.title} title={m.h1} intro={m.intro}>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a href="#enquire" className="btn-primary !px-6 !py-4 text-base">Request a Free Consultation <LuArrowRight /></a>
          <Link to={`/demos/${demo.slug}/app`} className="btn-ghost !px-6 !py-4 text-base">Try the {demo.name} demo</Link>
        </div>
      </PageHero>
      <section className="py-20">
        <div className="container-q grid gap-6 md:grid-cols-2">
          {m.sections.map((s) => (
            <div key={s.h} className="reveal card p-7">
              <h2 className="text-2xl font-bold">{s.h}</h2>
              <p className="mt-3 leading-relaxed text-slate-600">{s.body}</p>
              <ul className="mt-5 space-y-2.5 text-slate-700">{s.bullets.map((b) => <Check key={b}>{b}</Check>)}</ul>
            </div>
          ))}
        </div>
      </section>
      <section className="border-y border-ink/5 bg-white py-20">
        <div className="container-q grid items-center gap-12 lg:grid-cols-2">
          <DemoVideo slug={demo.slug} title={demo.name} className="glow" />
          <div>
            <SectionHeading eyebrow="See it working" title={demo.name} intro={demo.tagline} />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/demos/${demo.slug}/app`} className="btn-primary">Launch demo <LuArrowRight /></Link>
              <Link to={`/services/${svc.slug}`} className="btn-outline">{svc.name}</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="py-20" id="enquire">
        <div className="container-q grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="FAQ" title="Common questions" />
            <div className="mt-8"><FAQ faqs={m.faqs} /></div>
          </div>
          <div className="card h-fit p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Tell us about your project</h2>
            <div className="mt-6"><EnquiryForm service={m.service} source={`market:${m.slug}`} /></div>
          </div>
        </div>
      </section>
      <CTABand service={m.service} />
    </div>
  );
}
