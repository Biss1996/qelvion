// npm run db:seed — adds clearly-labelled SAMPLE enquiries so you can explore the admin dashboard.
// Every sample lead uses an @example.com address and a "[SAMPLE]" description prefix. Never run against production.
import { connect, migrate, db } from './index.js';
import { ensureFirstAdmin } from '../lib/auth.js';
import { uuid } from '../lib/security.js';
import { config } from '../config.js';

if (config.isProd && process.env.FORCE_SEED !== 'true') { console.error('Refusing to seed sample data in production.'); process.exit(1); }

const conn = await connect();
await migrate();
await ensureFirstAdmin();

const sample = [
  ['Faith Njeri', 'KE', 'ecommerce-development', 'google', 'cpc', 'ke-ecommerce-search', 'qualified', 'KES 300,000 – 750,000', 'We sell skincare on Instagram and want our own store with M-Pesa checkout.'],
  ['Kevin Otieno', 'KE', 'payment-integration', 'facebook', 'paid_social', 'mpesa-leads-nov', 'new', 'KES 100,000 – 300,000', 'Need STK Push on our school fees portal with reconciliation.'],
  ['Sarah Mitchell', 'US', 'saas-development', 'google', 'organic', null, 'consultation_booked', '$20,000 – $50,000', 'Looking for a partner to build an MVP for clinic scheduling.'],
  ['James Carter', 'GB', 'custom-web-applications', 'linkedin.com', 'social', null, 'proposal_sent', '$7,500 – $20,000', 'Internal tool to replace our spreadsheet-based job tracking.'],
  ['Amina Hassan', 'KE', 'website-development', 'tiktok', 'paid_social', 'ke-websites-tt', 'contacted', 'Under KES 100,000', 'Restaurant website with menu and WhatsApp ordering.'],
  ['Peter Mwangi', 'KE', 'business-management-systems', '(direct)', '(none)', null, 'won', 'KES 750,000 – 2,000,000', 'Hardware distributor with 3 branches needs stock and invoicing system.'],
  ['Olivia Brown', 'CA', 'mobile-app-development', 'google', 'cpc', 'intl-apps', 'new', '$7,500 – $20,000', 'Loyalty app for our coffee shops.'],
  ['Daniel Kiprop', 'KE', 'business-automation', 'facebook', 'paid_social', 'mpesa-leads-nov', 'lost', 'Not sure yet', 'Automate invoices and reminders for our logistics company.'],
];

let i = 0;
for (const [name, country, service, src, med, camp, status, budget, desc] of sample) {
  const created = new Date(Date.now() - (i * 2.3 + 0.4) * 864e5).toISOString();
  const email = `${name.split(' ')[0].toLowerCase()}.sample${i}@example.com`;
  const exists = await db.one('SELECT id FROM leads WHERE email = $1', [email]);
  if (!exists) {
    await db.query(
      `INSERT INTO leads (id, reference, name, email, phone, country, service, description, budget, contact_method, intent, status, source_page, form,
        utm_source, utm_medium, utm_campaign, first_source, first_medium, first_campaign, is_spam, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'WhatsApp','consultation',$10,'/contact','contact',$11,$12,$13,$11,$12,$13,0,$14,$14)`,
      [uuid(), `QLV-SAMPLE-${String(i + 1).padStart(2, '0')}`, `${name} (sample)`, email, country === 'KE' ? '0700 000 00' + i : '+1 555 000 000' + i, country, service, `[SAMPLE] ${desc}`, budget, status, src === '(direct)' ? null : src, med === '(none)' ? null : med, camp, created],
    );
  }
  i++;
}
console.log(`Seeded ${sample.length} sample enquiries (marked [SAMPLE], @example.com).`);
await conn.close();
