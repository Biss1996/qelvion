// Market / solution landing pages. Each page carries genuinely different information
// for its audience — not the same text with a different country name.

export const markets = [
  {
    slug: 'website-development-kenya',
    region: 'KE',
    title: 'Website Development in Kenya',
    h1: 'Website development for Kenyan businesses that want more enquiries',
    intro:
      'Most Kenyan customers will first meet your business on a phone, often on mobile data. We build websites that load quickly on Safaricom and Airtel networks, show up on Google for local searches, and make it effortless to call, WhatsApp or pay.',
    service: 'website-development',
    demo: 'apexbuild',
    sections: [
      {
        h: 'Built for how Kenyans browse',
        body: 'Mobile traffic dominates in Kenya, and data costs matter. We keep pages light, compress images, and avoid heavy scripts so your site stays fast without draining bundles.',
        bullets: ['Mobile-first layouts tested on mid-range Android phones', 'Click-to-call and WhatsApp buttons on every page', 'Optimised images served from a CDN'],
      },
      {
        h: 'Found on Google in your town',
        body: 'Local search intent — "plumber in Westlands", "school in Kisumu" — drives high-value enquiries. We structure pages and data so search engines understand where and what you serve.',
        bullets: ['Location and service pages with real, useful content', 'Google Business Profile alignment', 'Local business structured data'],
      },
      {
        h: 'Ready for M-Pesa when you need it',
        body: 'Deposits, bookings, school fees or product sales — your website can accept M-Pesa STK Push payments that are verified on the server before anything is confirmed.',
        bullets: ['Paybill and Till integrations', 'Payment receipts and records', 'Admin view of every transaction'],
      },
      {
        h: 'Compliant with the Data Protection Act',
        body: 'Contact forms and analytics collect personal data. We implement consent controls, privacy notices and minimal data collection in line with Kenya’s Data Protection Act, 2019.',
        bullets: ['Cookie and analytics consent', 'Privacy policy and data-handling guidance', 'Secure storage of enquiries'],
      },
    ],
    faqs: [
      { q: 'Can you work with businesses outside Nairobi?', a: 'Yes. We work remotely with businesses across Kenya and meet in person where practical.' },
      { q: 'Can I pay for the project via M-Pesa?', a: 'Yes. Project invoices can be paid via M-Pesa or bank transfer, in KES.' },
      { q: 'Do you register domains like .co.ke?', a: 'We can guide you through registering .co.ke or .com domains in your business name so you remain the owner.' },
    ],
    seoTitle: 'Website Development in Kenya — Fast, Mobile-First Websites',
    seoDescription: 'Website development for Kenyan businesses: fast on mobile data, local SEO, WhatsApp and M-Pesa ready, Data Protection Act aware. Qelvion Technologies.',
  },
  {
    slug: 'ecommerce-development-kenya',
    region: 'KE',
    title: 'E-commerce Development in Kenya',
    h1: 'Online stores for Kenya, with M-Pesa checkout built in',
    intro:
      'Selling online in Kenya means meeting customers where they pay: M-Pesa. We build stores with STK Push checkout, delivery-zone pricing and order tracking, so customers can buy in a few taps and you can fulfil with confidence.',
    service: 'ecommerce-development',
    demo: 'commerce',
    sections: [
      {
        h: 'Checkout that matches local habits',
        body: 'Customers enter their phone number, approve the M-Pesa prompt with their PIN, and the order is confirmed only after the payment is verified on the server.',
        bullets: ['M-Pesa STK Push', 'Pay on delivery option where you allow it', 'Card payments for diaspora and international buyers'],
      },
      {
        h: 'Delivery across counties',
        body: 'Set delivery fees by zone — CBD, Nairobi suburbs, major towns or countrywide courier — and let customers track their orders.',
        bullets: ['Zone-based delivery pricing', 'Pickup-point and courier options', 'SMS or WhatsApp order updates'],
      },
      {
        h: 'Sell on social, fulfil in one place',
        body: 'Many Kenyan stores sell through Instagram, TikTok and WhatsApp. We connect product catalogues and track campaigns so every order lands in one dashboard.',
        bullets: ['Meta and TikTok catalogue feeds', 'Campaign attribution on every order', 'Shareable product links'],
      },
    ],
    faqs: [
      { q: 'Do I need a Paybill or Till for M-Pesa checkout?', a: 'For a direct Daraja integration, yes. Aggregators can be an option if you do not have one yet; we help you decide.' },
      { q: 'Can you integrate eTIMS invoicing?', a: 'Tax-invoicing integrations can be scoped based on your setup and the available APIs.' },
      { q: 'Can the store handle flash sales?', a: 'Yes. We design for traffic spikes with caching, a CDN and scalable hosting.' },
    ],
    seoTitle: 'E-commerce Development in Kenya with M-Pesa Checkout',
    seoDescription: 'Custom e-commerce stores for Kenya with M-Pesa STK Push, delivery zones, order tracking and social selling. Try our working store demo.',
  },
  {
    slug: 'custom-software-development',
    region: 'GLOBAL',
    title: 'Custom Software Development',
    h1: 'Custom software development, from first workshop to production',
    intro:
      'We help organisations replace fragile spreadsheets and ill-fitting tools with software built around their operations — scoped carefully, delivered in phases, and engineered to be maintained for years.',
    service: 'custom-web-applications',
    demo: 'suite',
    sections: [
      {
        h: 'A delivery process that reduces risk',
        body: 'We start with discovery and a prototype, agree a written scope, and deliver working software in short sprints so you see progress every week or two.',
        bullets: ['Discovery workshop and written scope', 'Clickable prototype before build', 'Sprint demos and transparent backlog'],
      },
      {
        h: 'Engineering you can rely on',
        body: 'Applications are built on a modern, well-supported stack with automated deployments, backups and monitoring.',
        bullets: ['React, Node.js and PostgreSQL', 'Role-based access and audit logs', 'Hosted on DigitalOcean with managed databases'],
      },
      {
        h: 'You own everything',
        body: 'Source code, infrastructure accounts and documentation belong to you. No lock-in.',
        bullets: ['Code in your repository', 'Infrastructure in your account', 'Handover documentation'],
      },
    ],
    faqs: [
      { q: 'Fixed price or time and materials?', a: 'Well-defined phases can be fixed-scope; evolving products often suit a monthly retainer. We recommend the model that fits your project.' },
      { q: 'How do we communicate during the project?', a: 'A shared channel for day-to-day questions, scheduled sprint reviews and a live backlog you can view.' },
    ],
    seoTitle: 'Custom Software Development Company',
    seoDescription: 'Custom software development delivered in phases: discovery, prototype, sprints and launch. React, Node.js and PostgreSQL on DigitalOcean.',
  },
  {
    slug: 'saas-development-company',
    region: 'GLOBAL',
    title: 'SaaS Development Company',
    h1: 'A SaaS development partner for founders and product teams',
    intro:
      'From validating an idea to scaling a multi-tenant platform, we build SaaS products with the foundations investors and customers expect: secure tenancy, billing, analytics and a roadmap driven by data.',
    service: 'saas-development',
    demo: 'taskpilot',
    sections: [
      {
        h: 'Launch a focused MVP',
        body: 'We help you choose the smallest feature set that proves value, then build it properly so you are not rewriting it in six months.',
        bullets: ['Problem and user definition', 'Prioritised MVP scope', 'Production-ready foundations'],
      },
      {
        h: 'Billing for every market',
        body: 'Charge international customers by card and African customers via mobile money, with plans, trials and invoices handled in one place.',
        bullets: ['Plans, trials and upgrades', 'Card and M-Pesa billing', 'Usage limits per plan'],
      },
      {
        h: 'Measure what matters',
        body: 'Activation, retention and feature usage are tracked from the first release so you can make product decisions with evidence.',
        bullets: ['Product analytics events', 'Admin metrics dashboard', 'Customer feedback loops'],
      },
    ],
    faqs: [
      { q: 'Can you build for both web and mobile?', a: 'Yes. An API-first backend lets us deliver a web app first and add mobile apps later without rebuilding.' },
      { q: 'Do you help after launch?', a: 'Yes. Most SaaS clients continue with a monthly product-development retainer.' },
    ],
    seoTitle: 'SaaS Development Company — MVP to Scale',
    seoDescription: 'SaaS development partner: MVP scoping, multi-tenant architecture, subscriptions with card and M-Pesa billing, and product analytics.',
  },
  {
    slug: 'business-automation-solutions',
    region: 'GLOBAL',
    title: 'Business Automation Solutions',
    h1: 'Business automation that removes hours of manual work every week',
    intro:
      'If your team copies data between systems, chases approvals or sends the same messages every day, automation can take that work over — reliably and with a full audit trail.',
    service: 'business-automation',
    demo: 'flowsync',
    sections: [
      {
        h: 'Common automations we build',
        body: 'We focus on high-volume, rule-based tasks where errors and delays cost money.',
        bullets: ['Order → invoice → receipt → notification', 'Payment reconciliation against bank or M-Pesa records', 'Lead routing and follow-up reminders', 'Scheduled management reports'],
      },
      {
        h: 'Safe by design',
        body: 'New automations run alongside the existing process until results match, with retries and alerts for every failure.',
        bullets: ['Parallel run before switch-over', 'Retries and dead-letter queues', 'Step-by-step execution logs'],
      },
    ],
    faqs: [
      { q: 'Do we need new software to automate?', a: 'Not always. Many automations connect the tools you already use through their APIs.' },
      { q: 'How do we measure the benefit?', a: 'We record baseline time and error rates before automation and report the change afterwards.' },
    ],
    seoTitle: 'Business Automation Solutions & Workflow Systems',
    seoDescription: 'Automate orders, invoicing, reconciliation and follow-ups with reliable workflows, retries and audit logs. See the FlowSync demo.',
  },
  {
    slug: 'software-development-for-us-businesses',
    region: 'US',
    title: 'Website & Software Development for US Businesses',
    h1: 'Software development for US businesses, delivered by a dedicated remote team',
    intro:
      'US companies work with us for senior-level engineering, clear communication and dependable delivery. Our Nairobi-based team (UTC+3) overlaps with US Eastern mornings and keeps work moving while you sleep.',
    service: 'custom-web-applications',
    demo: 'taskpilot',
    sections: [
      {
        h: 'Working hours that work for you',
        body: 'Nairobi is 7–8 hours ahead of US Eastern time. We schedule calls in your morning and hand over progress at the end of our day, so you start each day with updates.',
        bullets: ['Daily async updates', 'Live calls in US Eastern mornings', 'Shared backlog and staging environment'],
      },
      {
        h: 'Contracts, payment and IP',
        body: 'We work under clear written agreements with milestones, invoice in USD, and assign intellectual property to you on payment.',
        bullets: ['USD invoicing', 'Milestone-based payments', 'IP assignment and NDAs'],
      },
      {
        h: 'Privacy and accessibility expectations',
        body: 'We build with US expectations in mind — accessible interfaces aligned with WCAG guidance and privacy controls suitable for state privacy laws such as California’s CCPA/CPRA.',
        bullets: ['WCAG-aligned accessibility', 'Consent and opt-out controls', 'Secure data handling'],
      },
    ],
    faqs: [
      { q: 'Can you work with our in-house team?', a: 'Yes. We can deliver complete projects or work alongside your engineers in your repositories and processes.' },
      { q: 'How do you handle time-sensitive issues?', a: 'Support plans define response times, and critical alerts are monitored outside regular hours where agreed.' },
    ],
    seoTitle: 'Software & Website Development for US Businesses',
    seoDescription: 'Remote software and website development for US companies: USD invoicing, IP assignment, Eastern-time overlap and WCAG-aligned builds.',
  },
  {
    slug: 'software-development-uk-canada',
    region: 'UK/CA',
    title: 'Software Development for UK & Canadian Businesses',
    h1: 'A remote engineering partner for UK and Canadian companies',
    intro:
      'For UK clients, Nairobi is just two to three hours ahead, so we share almost the whole working day. For Canadian clients we overlap with Eastern mornings and use structured async handovers.',
    service: 'custom-web-applications',
    demo: 'suite',
    sections: [
      {
        h: 'United Kingdom',
        body: 'Near-identical working hours make real-time collaboration easy. We build with UK GDPR and PECR consent requirements in mind for analytics and marketing tools.',
        bullets: ['Full working-day overlap', 'UK GDPR-aware data handling', 'GBP or USD invoicing'],
      },
      {
        h: 'Canada',
        body: 'We plan around Eastern and Pacific time zones with scheduled morning calls and daily written progress updates, and respect PIPEDA and provincial privacy expectations.',
        bullets: ['Morning-overlap calls', 'Async daily updates', 'CAD or USD invoicing'],
      },
    ],
    faqs: [
      { q: 'Can you sign a data processing agreement?', a: 'Yes. Where we process personal data on your behalf we can put an appropriate data processing agreement in place.' },
    ],
    seoTitle: 'Software Development Partner for UK & Canada',
    seoDescription: 'Remote software development for UK and Canadian businesses with strong time-zone overlap, privacy-aware engineering and flexible invoicing.',
  },
];

export const marketBySlug = Object.fromEntries(markets.map((m) => [m.slug, m]));
