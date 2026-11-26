import { LuArrowRight } from 'react-icons/lu';
import { Link } from '../lib/router.jsx';
import { useReveal } from '../lib/hooks.js';
import { useSeo, breadcrumbLd } from '../lib/seo.js';
import { site, process, principles, stack } from '../content/site.js';
import { PageHero, SectionHeading, CTABand } from '../components/ui.jsx';

export default function About() {
  const ref = useReveal();
  useSeo({ title: 'About Qelvion Technologies', description: site.description, path: '/about', jsonLd: breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]) });
  return (
    <div ref={ref}>
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]} eyebrow="About us" title="A technology partner, not just a vendor" intro={site.description} />
      <section className="py-20">
        <div className="container-q grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Our mission" title="Technology Beyond Expectations." />
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-600">
              <p>We started Qelvion to give growing businesses access to the kind of engineering, design and product thinking usually reserved for large enterprises — delivered with honesty and care.</p>
              <p>Based in Nairobi, we serve clients across Kenya and East Africa as well as the United States, the United Kingdom, Canada and other international markets. We understand local realities like M-Pesa, mobile data costs and data-protection law, and we build to international standards of security, accessibility and maintainability.</p>
              <p>We prefer to prove capability rather than claim it — which is why our Demo Lab exists.</p>
            </div>
            <Link to="/demos" className="btn-primary mt-8">Explore Live Demos <LuArrowRight /></Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {principles.map((p) => (
              <div key={p.t} className="reveal card p-6"><h3 className="font-semibold">{p.t}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{p.d}</p></div>
            ))}
            <div className="reveal card p-6 sm:col-span-2">
              <h3 className="font-semibold">Markets we serve</h3>
              <div className="mt-3 flex flex-wrap gap-2">{site.markets.map((m) => <span key={m} className="rounded-full bg-cloud px-3 py-1.5 text-sm">{m}</span>)}</div>
            </div>
          </div>
        </div>
      </section>
      <section id="process" className="border-y border-ink/5 bg-white py-20">
        <div className="container-q">
          <SectionHeading eyebrow="Process" title="How every project runs" intro="Transparent from the first call. You always know what’s being built, what’s next and what it costs." />
          <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {process.map((p, i) => (
              <li key={p.t} className="reveal rounded-2xl border border-ink/8 bg-cloud p-6">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-electric font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{p.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="py-20">
        <div className="container-q">
          <SectionHeading eyebrow="Technology" title="A modern, proven stack" intro="We choose mature, well-supported technology so your product is easy to maintain and hire for." />
          <div className="mt-10 flex flex-wrap gap-3">{stack.map((t) => <span key={t} className="rounded-xl border border-ink/10 bg-white px-4 py-2.5 font-medium">{t}</span>)}</div>
        </div>
      </section>
      <CTABand />
    </div>
  );
}
