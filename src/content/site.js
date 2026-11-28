export const site = {
  name: 'Qoda Technologies',
  shortName: 'Qoda',
  domain: 'qodatechnologies.com',
  url: 'https://qodatechnologies.com',
  tagline: 'Technology Beyond Expectations.',
  description:
    'Qoda Technologies is an international technology and software engineering company that designs, develops and delivers digital products, intelligent business systems and custom software that help businesses innovate, automate operations and grow.',
  email: 'hello@qodatechnologies.com',
  location: 'Nairobi, Kenya',
  markets: ['Kenya & East Africa', 'United States', 'United Kingdom', 'Canada', 'International'],
  hours: 'Mon–Fri, 8:00–18:00 EAT (UTC+3)',
};

export const nav = [
  { label: 'Services', to: '/services' },
  { label: 'Demo Lab', to: '/demos' },
  { label: 'M-Pesa', to: '/mpesa-integration' },
  { label: 'Process', to: '/about#process' },
  { label: 'About', to: '/about' },
];

export const countries = [
  { code: 'KE', name: 'Kenya', currency: 'KES' },
  { code: 'UG', name: 'Uganda', currency: 'USD' },
  { code: 'TZ', name: 'Tanzania', currency: 'USD' },
  { code: 'RW', name: 'Rwanda', currency: 'USD' },
  { code: 'US', name: 'United States', currency: 'USD' },
  { code: 'GB', name: 'United Kingdom', currency: 'USD' },
  { code: 'CA', name: 'Canada', currency: 'USD' },
  { code: 'OTHER', name: 'Other country', currency: 'USD' },
];

// Budget ranges the CLIENT selects — these are not Qoda prices.
export const budgets = {
  KES: ['Under KES 100,000', 'KES 100,000 – 300,000', 'KES 300,000 – 750,000', 'KES 750,000 – 2,000,000', 'Above KES 2,000,000', 'Not sure yet'],
  USD: ['Under $2,500', '$2,500 – $7,500', '$7,500 – $20,000', '$20,000 – $50,000', 'Above $50,000', 'Not sure yet'],
};

export const contactMethods = ['WhatsApp', 'Phone call', 'Email', 'Video call'];

export const principles = [
  { t: 'No invented numbers', d: 'We quote after discovery and put scope, timeline and cost in writing.' },
  { t: 'You own the work', d: 'Source code, designs, domains and cloud accounts are yours.' },
  { t: 'Show, don’t tell', d: 'Every capability we sell has a working demo you can try today.' },
  { t: 'Secure by default', d: 'Secrets stay server-side, payments are verified, data is minimised.' },
];

export const process = [
  { t: 'Discovery call', d: 'A free 30-minute conversation about your goals, users and constraints.' },
  { t: 'Proposal & scope', d: 'A written scope with phases, timeline and cost — no surprises.' },
  { t: 'Design & prototype', d: 'You see and click through the solution before it is built.' },
  { t: 'Build in sprints', d: 'Working software every one to two weeks on a staging link.' },
  { t: 'Launch', d: 'Deployment, tracking, training and a monitored go-live.' },
  { t: 'Support & grow', d: 'Maintenance, improvements and new features as you scale.' },
];

export const stack = ['React', 'Node.js', 'Express', 'PostgreSQL', 'Tailwind CSS', 'Android / Kotlin', 'React Native', 'DigitalOcean', 'M-Pesa Daraja', 'REST APIs', 'GA4 & GTM', 'Meta & TikTok APIs'];
