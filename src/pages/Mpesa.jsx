import { LuArrowRight, LuSmartphone, LuWebhook, LuShieldCheck, LuRepeat, LuReceipt, LuScale, LuShoppingCart, LuGraduationCap, LuUsers, LuTicket, LuFileText, LuPuzzle } from 'react-icons/lu';
import { Link } from '../lib/router.jsx';
import { useReveal } from '../lib/hooks.js';
import { useSeo, breadcrumbLd, faqLd } from '../lib/seo.js';
import { serviceBySlug } from '../content/services.js';
import EnquiryForm from '../components/EnquiryForm.jsx';
import MpesaSimulator from '../components/MpesaSimulator.jsx';
import { PageHero, SectionHeading, FAQ, Check } from '../components/ui.jsx';

const offer = [
  [LuSmartphone, 'M-Pesa STK Push', 'Payment prompts sent straight to the customer’s phone — they just enter their PIN.'],
  [LuPuzzle, 'Safaricom Daraja API', 'Direct integration with your Paybill or Till, including go-live preparation.'],
  [LuWebhook, 'Callbacks & verification', 'Callbacks matched to pending transactions, validated and confirmed with a status query.'],
  [LuShieldCheck, 'Payment status management', 'Clear states — pending, paid, failed, cancelled, timed out — with safe retries.'],
  [LuScale, 'Reconciliation', 'Automatic matching of payments to orders or invoices, with exception reports.'],
  [LuReceipt, 'Receipts & records', 'M-Pesa receipt numbers stored with every transaction and sent to customers.'],
  [LuShoppingCart, 'E-commerce checkout', 'M-Pesa as a first-class checkout option alongside cards.'],
  [LuRepeat, 'Subscriptions & recurring billing', 'Recurring payment prompts and reminders where the provider supports it.'],
  [LuFileText, 'Custom integrations', 'PayHero, HashPay and other providers through one adapter, so you can switch later.'],
];

const useCases = [[LuShoppingCart, 'Online shops'], [LuGraduationCap, 'Schools & colleges'], [LuUsers, 'SACCOs & chamas'], [LuTicket, 'Events & ticketing'], [LuRepeat, 'SaaS subscriptions'], [LuFileText, 'Invoices & utilities']];

export default function MpesaPage() {
  const ref = useReveal();
  const s = serviceBySlug['payment-integration'];
  useSeo({
    title: 'M-Pesa Integration Services — STK Push & Daraja API',
    description: 'M-Pesa STK Push and Safaricom Daraja API integration for Kenyan businesses: callback verification, reconciliation, receipts, PayHero and HashPay support. Try a live simulation.',
    path: '/mpesa-integration',
    jsonLd: [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'M-Pesa Integration', path: '/mpesa-integration' }]), faqLd(s.faqs)],
  });
  return (
    <div ref={ref}>
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'M-Pesa Integration', path: '/mpesa-integration' }]} eyebrow="Kenya & East Africa" title="M-Pesa integration for businesses that can’t afford payment mistakes" intro="We connect your website, app or system to M-Pesa through Safaricom Daraja or trusted aggregators — and we verify every payment on the server before anything is fulfilled.">
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a href="#enquire" className="btn-primary !px-6 !py-4 text-base">Get an M-Pesa integration quote <LuArrowRight /></a>
          <a href="#simulate" className="btn-ghost !px-6 !py-4 text-base">Try the STK Push simulation</a>
        </div>
      </PageHero>

      <section className="py-20">
        <div className="container-q">
          <SectionHeading eyebrow="What we integrate" title="Everything around getting paid via M-Pesa" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offer.map(([I, t, d]) => (
              <div key={t} className="reveal card p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600"><I className="h-5 w-5" /></span>
                <h3 className="mt-4 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="simulate" className="border-y border-ink/5 bg-white py-20">
        <div className="container-q grid items-start gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Live simulation" title="See the verified payment flow in action" intro="This runs through our real server pipeline using a simulated provider — the same code paths a live Daraja integration uses, with no money involved." />
            <ul className="mt-8 space-y-3 text-slate-700">
              <Check>The STK Push response is treated as an acknowledgement only</Check>
              <Check>The callback is matched to a pending transaction by CheckoutRequestID</Check>
              <Check>Amounts and references are cross-checked before marking as paid</Check>
              <Check>Duplicate callbacks are ignored (idempotent processing)</Check>
              <Check>API keys and passkeys never reach the browser</Check>
            </ul>
          </div>
          <MpesaSimulator amount={1500} reference="INV-DEMO-001" description="Invoice INV-DEMO-001" />
        </div>
      </section>

      <section className="py-20">
        <div className="container-q grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Providers" title="One adapter, multiple payment providers" intro="Our provider adapter gives your system one consistent payment interface. Start with Daraja or an aggregator and switch or add providers later without rewriting checkout." />
            <div className="mt-8 grid grid-cols-2 gap-3">
              {['Safaricom Daraja', 'PayHero', 'HashPay', 'Other providers'].map((p) => <div key={p} className="rounded-xl border border-ink/10 bg-white px-4 py-4 text-center font-semibold">{p}</div>)}
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Use cases" title="Who we build M-Pesa payments for" />
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {useCases.map(([I, t]) => <div key={t} className="flex flex-col items-center gap-2 rounded-xl border border-ink/10 bg-white p-4 text-center text-sm font-medium"><I className="h-6 w-6 text-emerald-600" />{t}</div>)}
            </div>
            <Link to="/demos/commerce/app" className="btn-outline mt-6">Try M-Pesa checkout in our store demo <LuArrowRight /></Link>
          </div>
        </div>
      </section>

      <section className="py-20" id="enquire">
        <div className="container-q grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="FAQ" title="M-Pesa integration questions" />
            <div className="mt-8"><FAQ faqs={s.faqs} /></div>
          </div>
          <div className="card h-fit p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Get an M-Pesa integration quote</h2>
            <p className="mt-2 text-slate-600">Tell us about your platform and how you want to collect payments.</p>
            <div className="mt-6"><EnquiryForm service="payment-integration" source="mpesa-page" submitLabel="Get My Quote" intent="quote" /></div>
          </div>
        </div>
      </section>
    </div>
  );
}
