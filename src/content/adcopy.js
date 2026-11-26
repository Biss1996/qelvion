// Ad copy for Meta (Facebook/Instagram) and other paid social, per service and market.
// Used by Admin → Marketing exports (catalog feed + ad copy sheet) and the ad video end cards.
// Limits Meta shows without truncation (approx.): primary text ~125 chars, headline ~40, description ~30.
// No prices, statistics or results are claimed — keep it that way unless you can prove them.

export const adCopy = {
  'website-development': {
    lp: 'business-website',
    cta: 'GET_QUOTE',
    KE: { headline: 'Websites that bring in enquiries', primary: 'Your customers find you on their phones. We build fast, mobile-first websites with WhatsApp and M-Pesa built in. See a live demo.', description: 'Free consultation' },
    INTL: { headline: 'Senior web development, fully remote', primary: 'Fast, SEO-ready company websites built by a dedicated remote team. You own the code. Try a live demo, then get a written proposal.', description: 'Free consultation' },
  },
  'ecommerce-development': {
    lp: 'online-store',
    cta: 'GET_QUOTE',
    KE: { headline: 'Your online store, with M-Pesa checkout', primary: 'Sell online with a store your customers can pay in seconds — M-Pesa STK Push, stock and orders in one dashboard. Try the live demo.', description: 'Try the demo store' },
    INTL: { headline: 'Custom online stores that convert', primary: 'Card checkout, worldwide shipping, inventory and order management — custom-built and fully yours. Try our live demo store today.', description: 'Try the demo store' },
  },
  'custom-web-applications': {
    lp: 'business-system',
    cta: 'LEARN_MORE',
    KE: { headline: 'Software that fits your business', primary: 'Still running operations on spreadsheets? We build web apps around how your team actually works — dashboards, approvals, portals.', description: 'Book a free call' },
    INTL: { headline: 'Custom software, delivered in sprints', primary: 'Replace spreadsheets and clunky tools with software built around your workflow. Written scope first, working software every sprint.', description: 'Book a free call' },
  },
  'saas-development': {
    lp: 'saas-mvp',
    cta: 'LEARN_MORE',
    KE: { headline: 'Build your SaaS MVP the right way', primary: 'Have a SaaS idea? We build secure multi-tenant products with subscriptions via M-Pesa or card. Click through our live SaaS demo.', description: 'See the SaaS demo' },
    INTL: { headline: 'From SaaS idea to paying customers', primary: 'MVP scoping, multi-tenant architecture, subscription billing and analytics — built properly the first time. Try our live SaaS demo.', description: 'See the SaaS demo' },
  },
  'mobile-app-development': {
    lp: 'mobile-app',
    cta: 'LEARN_MORE',
    KE: { headline: 'Android apps your customers keep', primary: 'Wallets, rewards, bookings and field apps — Android and cross-platform apps connected securely to your systems. Try our app demo.', description: 'Try the app demo' },
    INTL: { headline: 'Mobile apps, designed and built', primary: 'Android and cross-platform apps with secure APIs, payments and push notifications. Tap through our interactive app prototype.', description: 'Try the app demo' },
  },
  'business-automation': {
    lp: 'automation',
    cta: 'LEARN_MORE',
    KE: { headline: 'Stop doing it by hand', primary: 'Orders, invoices, receipts and reminders that run themselves — with logs, retries and alerts. Watch a workflow run in our demo.', description: 'Watch it run' },
    INTL: { headline: 'Automate the busywork', primary: 'Order-to-invoice, reconciliation and follow-ups automated reliably, with a full audit trail. Watch a live workflow run in our demo.', description: 'Watch it run' },
  },
  'api-integrations': {
    lp: 'automation',
    cta: 'LEARN_MORE',
    KE: { headline: 'Make your systems talk', primary: 'Connect payments, SMS, accounting and logistics with secure APIs and integrations that are monitored — not silently broken.', description: 'Free consultation' },
    INTL: { headline: 'APIs & integrations that just work', primary: 'Secure REST APIs, webhooks and third-party integrations with monitoring and documentation. Talk to our engineering team.', description: 'Free consultation' },
  },
  'payment-integration': {
    lp: 'mpesa-integration',
    cta: 'GET_QUOTE',
    KE: { headline: 'Accept M-Pesa on your website', primary: 'M-Pesa STK Push via Daraja or PayHero — every payment verified on the server and matched to its order. Try a live simulation.', description: 'Try the M-Pesa demo' },
    INTL: { headline: 'Payments in Africa & worldwide', primary: 'Card gateways plus M-Pesa for East Africa — verified server-side and reconciled automatically. See the checkout demo in action.', description: 'See the checkout demo' },
  },
  'business-management-systems': {
    lp: 'business-system',
    cta: 'GET_QUOTE',
    KE: { headline: 'Run your business from one system', primary: 'Customers, stock, sales, invoices and reports in one place — with M-Pesa payments and user roles. Explore our live ERP demo.', description: 'Explore the demo' },
    INTL: { headline: 'One system for sales, stock & cash', primary: 'A custom ERP/CRM for customers, inventory, invoicing and reporting — built around your process. Explore our live demo.', description: 'Explore the demo' },
  },
  'maintenance-support': {
    lp: 'business-website',
    cta: 'CONTACT_US',
    KE: { headline: 'Keep your systems fast and secure', primary: 'Monitoring, updates, backups and performance tuning for your website and software — so problems are fixed before customers notice.', description: 'Talk to us' },
    INTL: { headline: 'Reliable maintenance & support', primary: 'Monitoring, security updates, backups and optimisation for websites, apps and integrations — with clear response times.', description: 'Talk to us' },
  },
};

// Opening hook shown on the first second of each ad video (stops the scroll).
export const videoHooks = {
  commerce: { KE: 'Customers pay with M-Pesa in seconds', INTL: 'A store your customers can pay in seconds' },
  apexbuild: { KE: 'A website that wins you contracts', INTL: 'A website that wins you contracts' },
  suite: { KE: 'Your whole business in one system', INTL: 'Your whole business in one system' },
  taskpilot: { KE: 'Your SaaS idea — built properly', INTL: 'Your SaaS idea — built properly' },
  mobile: { KE: 'An app your customers keep', INTL: 'An app your customers keep' },
  flowsync: { KE: 'Let software do the busywork', INTL: 'Let software do the busywork' },
};
