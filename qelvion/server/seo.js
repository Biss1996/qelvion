// Server-side SEO: per-route <title>, meta, canonical, Open Graph and JSON-LD injected into index.html,
// correct 404 status codes for unknown URLs, plus sitemap.xml and robots.txt.
import { config } from './config.js';
import { site } from '../src/content/site.js';
import { services, serviceBySlug } from '../src/content/services.js';
import { demos, demoBySlug } from '../src/content/demos.js';
import { markets, marketBySlug } from '../src/content/markets.js';
import { campaignBySlug } from '../src/content/campaigns.js';

const BASE = () => config.siteUrl;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const jsonld = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: BASE() + it[1] })) });
const faq = (faqs) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
const org = () => ({ '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: site.url, logo: `${site.url}/brand/icon-512.png`, slogan: site.tagline, areaServed: ['KE', 'US', 'GB', 'CA'], address: { '@type': 'PostalAddress', addressLocality: 'Nairobi', addressCountry: 'KE' } });

/** Returns { title, description, noindex, jsonLd, status } for a path. */
export function routeMeta(pathname) {
  const p = pathname.replace(/\/+$/, '') || '/';
  const seg = p.split('/').filter(Boolean);
  const DEF = { title: null, description: 'Qelvion Technologies designs and builds websites, custom software, SaaS products, mobile apps, business automation and M-Pesa payment integrations for businesses in Kenya and worldwide.', jsonLd: [org()], status: 200 };
  if (p === '/') return { ...DEF, jsonLd: [org(), { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url }] };
  if (p === '/services') return { title: 'Software Development Services', description: 'Websites, e-commerce, custom web applications, SaaS, mobile apps, automation, APIs, M-Pesa payments, ERP/CRM and maintenance — delivered by Qelvion Technologies.', jsonLd: [crumbs([['Home', '/'], ['Services', '/services']])] };
  if (seg[0] === 'services' && seg.length === 2) {
    const s = serviceBySlug[seg[1]]; if (!s) return notFound();
    return { title: s.seoTitle, description: s.seoDescription, jsonLd: [crumbs([['Home', '/'], ['Services', '/services'], [s.name, p]]), faq(s.faqs), { '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.intro, provider: { '@type': 'Organization', name: site.name, url: site.url } }] };
  }
  if (p === '/demos') return { title: 'Demo Lab — Interactive Software Demos', description: 'Try six working applications built by Qelvion Technologies: e-commerce with M-Pesa checkout, ERP/CRM, SaaS, mobile app, workflow automation and a corporate website.', jsonLd: [crumbs([['Home', '/'], ['Demo Lab', '/demos']])] };
  if (seg[0] === 'demos' && seg.length >= 2) {
    const d = demoBySlug[seg[1]]; if (!d || seg.length > 3 || (seg[2] && seg[2] !== 'app')) return notFound();
    if (seg[2] === 'app') return { title: `${d.name} — Live Demo`, description: d.tagline, noindex: true };
    return { title: `${d.name} — ${d.category} Demo`, description: `${d.tagline} Try the interactive ${d.name} demo by Qelvion Technologies.`, jsonLd: [crumbs([['Home', '/'], ['Demo Lab', '/demos'], [d.name, p]])] };
  }
  if (p === '/mpesa-integration') return { title: 'M-Pesa Integration Services — STK Push & Daraja API', description: 'M-Pesa STK Push and Safaricom Daraja API integration for Kenyan businesses: callback verification, reconciliation, receipts, PayHero and HashPay support.', jsonLd: [crumbs([['Home', '/'], ['M-Pesa Integration', p]]), faq(serviceBySlug['payment-integration'].faqs)] };
  if (seg[0] === 'solutions' && seg.length === 2) {
    const m = marketBySlug[seg[1]]; if (!m) return notFound();
    return { title: m.seoTitle, description: m.seoDescription, jsonLd: [crumbs([['Home', '/'], ['Solutions', '/services'], [m.title, p]]), faq(m.faqs)] };
  }
  if (seg[0] === 'lp' && seg.length === 2) { const c = campaignBySlug[seg[1]]; return c ? { title: c.headline, description: c.sub, noindex: true } : notFound(); }
  const statics = {
    '/about': ['About Qelvion Technologies', site.description],
    '/contact': ['Contact Us — Request a Free Consultation', 'Talk to Qelvion Technologies about your website, software, app, automation or M-Pesa integration project.'],
    '/privacy': ['Privacy Policy', 'How Qelvion Technologies collects, uses and protects personal data.'],
    '/terms': ['Terms and Conditions', 'Terms governing the use of qelvion.com and the Qelvion Demo Lab.'],
  };
  if (statics[p]) return { title: statics[p][0], description: statics[p][1] };
  if (p === '/thank-you') return { title: 'Thank you', description: 'Enquiry received.', noindex: true };
  if (seg[0] === 'admin') return { title: 'Admin', description: 'Qelvion administration', noindex: true };
  return notFound();
}
const notFound = () => ({ title: 'Page not found', description: 'The page you were looking for could not be found.', noindex: true, status: 404 });

export function renderHead(pathname) {
  const m = routeMeta(pathname);
  const title = m.title ? `${m.title} | Qelvion Technologies` : 'Qelvion Technologies — Technology Beyond Expectations';
  const url = BASE() + (pathname === '/' ? '/' : pathname.replace(/\/+$/, ''));
  const img = `${BASE()}/brand/og-default.png`;
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="robots" content="${m.noindex ? 'noindex, nofollow' : 'index, follow'}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Qelvion Technologies" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
    ...(m.jsonLd || []).map((o) => `<script type="application/ld+json" data-q-jsonld="1">${jsonld(o)}</script>`),
  ];
  return { head: tags.join('\n    '), status: m.status || 200 };
}

export function sitemapXml() {
  const urls = ['/', '/services', '/demos', '/mpesa-integration', '/about', '/contact', '/privacy', '/terms',
    ...services.map((s) => `/services/${s.slug}`), ...demos.map((d) => `/demos/${d.slug}`), ...markets.map((m) => `/solutions/${m.slug}`)];
  const pri = (u) => (u === '/' ? '1.0' : u.startsWith('/services') || u === '/mpesa-integration' || u === '/demos' ? '0.9' : u.startsWith('/solutions') ? '0.8' : '0.6');
  const today = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${BASE()}${u}</loc><lastmod>${today}</lastmod><priority>${pri(u)}</priority></url>`).join('\n')}\n</urlset>\n`;
}

export function robotsTxt() {
  if (config.noindex) return 'User-agent: *\nDisallow: /\n';
  return ['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /api/', 'Disallow: /lp/', 'Disallow: /thank-you', 'Disallow: /demos/*/app', '', `Sitemap: ${BASE()}/sitemap.xml`, ''].join('\n');
}
