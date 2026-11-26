import { LuMail, LuPhone, LuMapPin, LuClock, LuMessageCircle } from 'react-icons/lu';
import { useQuery } from '../lib/router.jsx';
import { useSeo, breadcrumbLd } from '../lib/seo.js';
import { env } from '../lib/env.js';
import { site } from '../content/site.js';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { WhatsAppLink } from '../components/WhatsApp.jsx';
import { PageHero } from '../components/ui.jsx';

export default function Contact() {
  const q = useQuery();
  useSeo({ title: 'Contact Us — Request a Free Consultation', description: 'Talk to Qelvion Technologies about your website, software, app, automation or M-Pesa integration project. Free consultation and written proposal.', path: '/contact', jsonLd: breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]) });
  return (
    <div>
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]} eyebrow="Contact" title="Let’s talk about your project" intro="Fill in the form and we’ll set up a free consultation. Prefer to chat? WhatsApp us directly." />
      <section className="py-16 sm:py-20">
        <div className="container-q grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div className="card p-6 sm:p-8">
            <EnquiryForm service={q.get('service') || ''} demo={q.get('demo') || ''} source="contact" />
          </div>
          <aside className="space-y-4">
            <WhatsAppLink location="contact_page" className="flex items-center gap-4 rounded-2xl bg-[#25D366] p-5 text-white shadow-lg transition hover:brightness-105">
              <LuMessageCircle className="h-7 w-7" />
              <span><span className="block font-semibold">Chat on WhatsApp</span><span className="text-sm opacity-90">Fastest way to reach our team</span></span>
            </WhatsAppLink>
            <div className="card space-y-4 p-6 text-slate-700">
              <p className="flex items-center gap-3"><LuMail className="text-electric" /> <a href={`mailto:${env.contactEmail}`} className="hover:text-electric">{env.contactEmail}</a></p>
              <p className="flex items-center gap-3"><LuPhone className="text-electric" /> <a href={`tel:+${env.whatsappKE}`} className="hover:text-electric">{env.phoneDisplay}</a></p>
              <p className="flex items-center gap-3"><LuMapPin className="text-electric" /> {site.location}</p>
              <p className="flex items-center gap-3"><LuClock className="text-electric" /> {site.hours}</p>
            </div>
            <div className="card p-6">
              <p className="font-semibold">What happens next</p>
              <ol className="mt-3 space-y-2 text-sm text-slate-600">
                <li>1. We review your enquiry and may ask a few questions.</li>
                <li>2. We schedule a free 30-minute consultation.</li>
                <li>3. You receive a written proposal with scope, timeline and cost.</li>
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
