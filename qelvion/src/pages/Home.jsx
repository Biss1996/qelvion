import { LuArrowRight, LuArrowUpRight, LuPlay, LuSmartphone, LuServer, LuReceipt, LuShieldCheck, LuGlobe, LuMapPin } from 'react-icons/lu';
import { Link } from '../lib/router.jsx';
import { useReveal } from '../lib/hooks.js';
import { useSeo, faqLd } from '../lib/seo.js';
import { env } from '../lib/env.js';
import { services } from '../content/services.js';
import { demos } from '../content/demos.js';
import { markets } from '../content/markets.js';
import { site, process, principles, stack } from '../content/site.js';
import Icon from '../components/Icon.jsx';
import HeroVisual from '../components/HeroVisual.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { SectionHeading, FAQ, DemoVideo, Check } from '../components/ui.jsx';

const homeFaqs = [
  { q: 'What kind of companies do you work with?', a: 'We work with startups, SMEs, established companies and organisations in Kenya, East Africa, the United States, the United Kingdom, Canada and beyond — anyone who needs dependable software, not just a website.' },
  { q: 'How do you price projects?', a: 'After a free discovery conversation we send a written proposal with scope, phases, timeline and cost. We do not publish fixed prices because every project is different.' },
  { q: 'Can I see your work before I commit?', a: 'Yes. Our Demo Lab contains working applications — an online store with M-Pesa checkout, a business management system, a SaaS product, a mobile app concept, a workflow automation and a corporate website. You can use all of them right now.' },
  { q: 'Do I own what you build?', a: 'Yes. You own the source code, designs, domain and cloud accounts.' },
  { q: 'Can you work with my existing system?', a: 'Yes. We regularly integrate with, extend or take over existing systems after a technical review.' },
];

export default function Home() {
  const ref = useReveal();
  useSeo({
    title: null,
    description: 'Qelvion Technologies designs and builds websites, custom software, SaaS products, mobile apps, business automation and M-Pesa payment integrations for businesses in Kenya and worldwide.',
    path: '/',
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: site.url, logo: `${site.url}/brand/icon-512.png`, slogan: site.tagline, email: env.contactEmail, areaServed: ['KE', 'US', 'GB', 'CA'], address: { '@type': 'PostalAddress', addressLocality: 'Nairobi', addressCountry: 'KE' } },
      { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url },
      faqLd(homeFaqs),
    ],
  });

  return (
    <div ref={ref}>
      {/* HERO */}
      <section className="relative overflow-hidden bg-midnight pb-20 pt-32 text-white sm:pt-36 lg:pb-28 lg:pt-44">
        <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
        <div className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-electric/20 blur-[120px]" />
        <div className="container-q relative grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
          <div className="animate-fade-up">
            <span className="eyebrow-dark"><span className="h-1.5 w-1.5 rounded-full bg-cyan" /> Software engineering · Nairobi → worldwide</span>
            <h1 className="mt-6 text-[2.6rem] font-bold leading-[1.04] sm:text-6xl lg:text-[4.2rem]">
              Digital products that <span className="text-gradient">grow your business.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-q">
              Qelvion Technologies designs, builds and runs websites, custom software, SaaS platforms, mobile apps, automation and M-Pesa payment systems for ambitious businesses in Kenya and around the world.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/contact" className="btn-primary !px-6 !py-4 text-base">Request a Free Consultation <LuArrowRight /></Link>
              <Link to="/demos" className="btn-ghost !px-6 !py-4 text-base"><LuPlay /> Explore Live Demos</Link>
            </div>
            <ul className="mt-10 grid max-w-xl grid-cols-1 gap-3 text-sm text-white/75 sm:grid-cols-2">
              <Check dark>Six working demos you can try now</Check>
              <Check dark>Written scope before any commitment</Check>
              <Check dark>M-Pesa, card and API integrations</Check>
              <Check dark>You own the code and accounts</Check>
            </ul>
          </div>
          <HeroVisual />
        </div>
        <div className="container-q relative mt-16 lg:mt-20">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/10 pt-8 text-sm text-slate-q">
            <span className="font-medium text-white/80">Built with</span>
            {stack.slice(0, 9).map((s) => <span key={s} className="whitespace-nowrap">{s}</span>)}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="py-20 sm:py-28" id="services">
        <div className="container-q">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading eyebrow="What we build" title="Complete digital solutions — not just websites" intro="From your first website to the systems that run your operations, one technology partner handles strategy, design, engineering, integrations and support." />
            <Link to="/services" className="btn-outline shrink-0">All services <LuArrowRight /></Link>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {services.map((s, i) => (
              <Link key={s.slug} to={`/services/${s.slug}`} className="reveal card group flex flex-col p-6 transition hover:-translate-y-1 hover:border-electric/30 hover:shadow-xl" style={{ transitionDelay: `${(i % 5) * 50}ms` }}>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyan text-white shadow-lg shadow-electric/20"><Icon name={s.icon} /></span>
                <h3 className="mt-5 text-lg font-semibold leading-snug">{s.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{s.short}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-electric">Learn more <LuArrowUpRight className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* DEMO LAB */}
      <section className="relative overflow-hidden bg-midnight py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-50" />
        <div className="container-q relative">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading dark eyebrow="Demo Lab" title="Don’t take our word for it. Use the software." intro="Six fully interactive applications with realistic sample data. Click, search, check out with M-Pesa, run workflows — then imagine it built for your business." />
            <Link to="/demos" className="btn-cyan shrink-0">Open the Demo Lab <LuArrowRight /></Link>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {demos.map((d, i) => (
              <article key={d.slug} className="reveal card-dark flex flex-col overflow-hidden" style={{ transitionDelay: `${(i % 3) * 60}ms` }}>
                <DemoVideo slug={d.slug} title={d.name} rounded="rounded-none" />
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: d.accent }}>{d.category}</p>
                  <h3 className="mt-2 text-xl font-semibold">{d.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-q">{d.tagline}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link to={`/demos/${d.slug}/app`} className="btn-primary !py-2.5">Launch demo <LuArrowRight /></Link>
                    <Link to={`/demos/${d.slug}`} className="btn-ghost !py-2.5">Details</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* M-PESA */}
      <section className="py-20 sm:py-28">
        <div className="container-q grid items-center gap-14 lg:grid-cols-2">
          <div className="reveal">
            <SectionHeading eyebrow="For Kenyan & East African businesses" title="M-Pesa payments, engineered properly" intro="STK Push checkout, Safaricom Daraja and aggregator integrations, callback verification and automatic reconciliation — so an order is only marked paid when the money is really there." />
            <ul className="mt-8 grid gap-3 text-slate-700 sm:grid-cols-2">
              {['M-Pesa STK Push', 'Safaricom Daraja API', 'Callback verification', 'Payment status management', 'Reconciliation & receipts', 'PayHero, HashPay & more'].map((x) => <Check key={x}>{x}</Check>)}
            </ul>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/mpesa-integration" className="btn-primary">M-Pesa integration services <LuArrowRight /></Link>
              <Link to="/demos/commerce/app" className="btn-outline">Try M-Pesa checkout demo</Link>
            </div>
          </div>
          <div className="reveal card relative overflow-hidden p-6 sm:p-8">
            <p className="text-sm font-semibold text-slate-500">How a verified M-Pesa payment flows</p>
            <ol className="mt-6 space-y-5">
              {[
                [LuSmartphone, 'Customer enters phone number at checkout', 'Your server — never the browser — calls the payment API with secret credentials.'],
                [LuReceipt, 'STK Push prompt appears on their phone', 'They confirm with their M-Pesa PIN. The initial API response is only an acknowledgement.'],
                [LuServer, 'Callback received and verified', 'The callback is matched to the pending transaction and cross-checked with a status query.'],
                [LuShieldCheck, 'Order confirmed, receipt recorded', 'Only now is the order marked paid, the receipt stored and the customer notified.'],
              ].map(([I, t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600">
                    <I className="h-5 w-5" />
                    {i < 3 && <span className="absolute left-1/2 top-11 h-5 w-px bg-emerald-500/30" />}
                  </span>
                  <div><p className="font-semibold">{t}</p><p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="border-y border-ink/5 bg-white py-20 sm:py-28">
        <div className="container-q">
          <SectionHeading center eyebrow="How we work" title="A clear process from first call to launch" intro="Predictable delivery, transparent progress and no surprises." />
          <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {process.map((p, i) => (
              <li key={p.t} className="reveal relative rounded-2xl border border-ink/8 bg-cloud p-6">
                <span className="font-display text-5xl font-bold text-electric/15">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-lg font-semibold">{p.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PRINCIPLES + MARKETS */}
      <section className="py-20 sm:py-28">
        <div className="container-q grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Why Qelvion" title="Built on principles you can verify" />
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {principles.map((p) => (
                <div key={p.t} className="reveal card p-6">
                  <h3 className="font-semibold">{p.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Where we work" title="Local expertise, international standards" />
            <div className="mt-10 space-y-3">
              {markets.map((m) => (
                <Link key={m.slug} to={`/solutions/${m.slug}`} className="reveal group flex items-center justify-between gap-4 rounded-2xl border border-ink/8 bg-white p-5 transition hover:border-electric/40">
                  <span className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-electric/10 text-electric">{m.region === 'KE' ? <LuMapPin /> : <LuGlobe />}</span>
                    <span className="font-medium">{m.title}</span>
                  </span>
                  <LuArrowRight className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-electric" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-20 sm:pb-28">
        <div className="container-q grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading eyebrow="FAQ" title="Questions clients ask us" intro="Can’t find your answer? Message us on WhatsApp or send an enquiry." />
          <FAQ faqs={homeFaqs} />
        </div>
      </section>

      {/* CONTACT */}
      <section className="relative overflow-hidden bg-midnight py-20 text-white sm:py-28" id="enquire">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
        <div className="pointer-events-none absolute -right-40 top-0 h-[480px] w-[480px] rounded-full bg-electric/20 blur-[120px]" />
        <div className="container-q relative grid gap-12 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <SectionHeading dark eyebrow="Start a project" title="Tell us what you want to build" intro="Share a few details and we’ll arrange a free consultation. You’ll get honest advice, even if the answer is that you don’t need custom software." />
            <ul className="mt-8 space-y-3 text-white/80">
              <Check dark>Free 30-minute discovery call</Check>
              <Check dark>Written proposal with scope and timeline</Check>
              <Check dark>NDA available on request</Check>
            </ul>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur sm:p-8">
            <EnquiryForm source="home" dark />
          </div>
        </div>
      </section>
    </div>
  );
}
