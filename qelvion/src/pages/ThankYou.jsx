import { LuCircleCheck, LuArrowRight } from 'react-icons/lu';
import { Link, useQuery } from '../lib/router.jsx';
import { useSeo } from '../lib/seo.js';
import { serviceBySlug } from '../content/services.js';
import { demos } from '../content/demos.js';
import { WhatsAppLink } from '../components/WhatsApp.jsx';

export default function ThankYou() {
  const q = useQuery();
  const ref = q.get('ref');
  const svc = serviceBySlug[q.get('service')];
  useSeo({ title: 'Thank you — enquiry received', description: 'Your enquiry has been received by Qelvion Technologies.', path: '/thank-you', noindex: true });
  return (
    <section className="relative overflow-hidden bg-midnight pb-24 pt-36 text-white">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-50" />
      <div className="container-q relative max-w-3xl text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-cyan/15 text-cyan"><LuCircleCheck className="h-10 w-10" /></span>
        <h1 className="mt-8 text-4xl font-bold sm:text-5xl">Thank you — we’ve received your enquiry</h1>
        <p className="mt-5 text-lg text-slate-q">
          {svc ? <>Our team will review your {svc.name.toLowerCase()} request</> : 'Our team will review your request'} and get back to you, usually within one business day.
        </p>
        {ref && <p className="mt-4 inline-block rounded-xl border border-white/10 bg-white/5 px-4 py-2 font-mono text-sm">Reference: <b className="text-cyan">{ref}</b></p>}
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <WhatsAppLink location="thank_you" message={`Hello Qelvion, I just sent an enquiry${ref ? ` (ref ${ref})` : ''}.`} className="btn-cyan !px-6 !py-4">Continue on WhatsApp</WhatsAppLink>
          <Link to="/demos" className="btn-ghost !px-6 !py-4">Explore Live Demos <LuArrowRight /></Link>
        </div>
        <div className="mt-16 text-left">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-q">While you wait — try a demo</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {demos.slice(0, 3).map((d) => (
              <Link key={d.slug} to={`/demos/${d.slug}/app`} className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-cyan/40">
                <p className="font-semibold">{d.name}</p><p className="mt-1 text-sm text-slate-q">{d.category}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
