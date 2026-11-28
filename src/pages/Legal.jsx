// NOTE FOR THE BUSINESS OWNER: these policies are a well-structured starting point written for the way this
// platform actually processes data. Have them reviewed by a qualified lawyer before launch (see docs/LAUNCH-CHECKLIST.md).
import { useSeo } from '../lib/seo.js';
import { env } from '../lib/env.js';
import { PageHero } from '../components/ui.jsx';

const UPDATED = '26 November 2026';

function Doc({ children }) {
  return (
    <section className="py-16">
      <div className="container-q max-w-3xl space-y-5 text-[17px] leading-relaxed text-slate-700 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
        {children}
      </div>
    </section>
  );
}

export function Privacy() {
  useSeo({ title: 'Privacy Policy', description: 'How Qoda Technologies collects, uses and protects personal data.', path: '/privacy' });
  return (
    <>
      <PageHero title="Privacy Policy" intro={`Last updated ${UPDATED}`} />
      <Doc>
        <p>Qoda Technologies (“Qoda”, “we”, “us”) respects your privacy. This policy explains what personal data we collect through qodatechnologies.com and our demos, why we collect it, and the choices you have. We process personal data in line with Kenya’s Data Protection Act, 2019 and, where applicable, the EU/UK GDPR and US state privacy laws.</p>
        <h2>1. Data we collect</h2>
        <ul>
          <li><b>Enquiry data</b> you submit: name, business email, phone/WhatsApp number, country, the service you are interested in, project description, budget range, preferred contact method and any file you choose to attach.</li>
          <li><b>Campaign attribution</b>: the advert or website that referred you (UTM parameters and advertising click identifiers such as gclid, fbclid or ttclid), the page you landed on, and when.</li>
          <li><b>Technical data</b>: IP address (used for security and rate-limiting and stored in truncated or hashed form), browser type and pages visited.</li>
          <li><b>Demo data</b>: what you enter in our demos is stored only in your own browser, except simulated payment requests, which are processed by our server without moving any money.</li>
        </ul>
        <h2>2. Why we use it</h2>
        <ul>
          <li>To respond to your enquiry and prepare proposals (steps at your request before a contract).</li>
          <li>To keep our website secure and prevent spam and abuse (legitimate interests).</li>
          <li>To understand which channels bring enquiries and improve our marketing — only with your consent for analytics and advertising cookies.</li>
        </ul>
        <h2>3. Cookies, analytics and advertising</h2>
        <p>Essential storage is always on. Analytics (Google Analytics) and marketing tags (Google Ads, Meta, TikTok) load only after you consent, and you can change your choice at any time via “Cookie settings” in the footer. When you consent to marketing, we may send event information — and, for enquiries, your email and phone number in irreversibly hashed form — to these platforms to measure ad performance. We never send passwords, payment credentials or your project description to advertising platforms.</p>
        <h2>4. Sharing</h2>
        <p>We do not sell personal data. We share it only with service providers that help us operate: hosting and database (DigitalOcean), email delivery, analytics and advertising platforms (with consent), and payment providers when you make a real payment to us. They process data under contract and appropriate safeguards.</p>
        <h2>5. International transfers</h2>
        <p>Our infrastructure may be located outside your country. Where we transfer personal data internationally we use appropriate safeguards as required by applicable law.</p>
        <h2>6. Retention</h2>
        <p>Enquiries are kept for up to 24 months after our last contact unless we enter into a contract, in which case project records are kept as required for legal and accounting purposes. Event logs are kept for up to 13 months.</p>
        <h2>7. Your rights</h2>
        <p>Depending on where you live, you may have the right to access, correct, delete or port your data, to object to or restrict processing, and to withdraw consent. To exercise these rights, email <a className="text-electric underline" href={`mailto:${env.contactEmail}`}>{env.contactEmail}</a>. You may also complain to the Office of the Data Protection Commissioner (Kenya) or your local authority.</p>
        <h2>8. Security</h2>
        <p>We use encryption in transit, access controls, hashed passwords, audit logs and regular backups. Secrets such as payment and API keys are kept server-side only.</p>
        <h2>9. Contact</h2>
        <p>Qoda Technologies, Nairobi, Kenya · <a className="text-electric underline" href={`mailto:${env.contactEmail}`}>{env.contactEmail}</a></p>
      </Doc>
    </>
  );
}

export function Terms() {
  useSeo({ title: 'Terms and Conditions', description: 'Terms governing the use of qodatechnologies.com and the Qoda Demo Lab.', path: '/terms' });
  return (
    <>
      <PageHero title="Terms and Conditions" intro={`Last updated ${UPDATED}`} />
      <Doc>
        <p>These terms govern your use of qodatechnologies.com, including the Demo Lab. By using the site you agree to them. Services we provide to clients are governed by a separate written agreement.</p>
        <h2>1. Website content</h2>
        <p>Content is provided for general information. We do our best to keep it accurate but it does not form an offer. Prices, timelines and deliverables are confirmed only in a written proposal or contract.</p>
        <h2>2. Demo Lab</h2>
        <ul>
          <li>Demos are for illustration only. Companies, products, people and figures shown are fictional sample data.</li>
          <li>No real payments are processed in demos. Do not enter real card details, PINs or passwords.</li>
          <li>Data you enter in demos is stored in your browser and may be reset at any time.</li>
        </ul>
        <h2>3. Acceptable use</h2>
        <p>You agree not to misuse the site, attempt to gain unauthorised access, send spam through our forms, or interfere with its operation.</p>
        <h2>4. Intellectual property</h2>
        <p>The Qoda name, logo, website design and demo software are owned by Qoda Technologies. Ownership of work we create for clients is set out in each client agreement.</p>
        <h2>5. Liability</h2>
        <p>To the extent permitted by law, we are not liable for losses arising from use of this website or the demos.</p>
        <h2>6. Governing law</h2>
        <p>These terms are governed by the laws of Kenya, without prejudice to mandatory consumer protections in your country of residence.</p>
        <h2>7. Contact</h2>
        <p><a className="text-electric underline" href={`mailto:${env.contactEmail}`}>{env.contactEmail}</a></p>
      </Doc>
    </>
  );
}
