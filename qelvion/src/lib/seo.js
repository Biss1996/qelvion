// Client-side head management. The server injects the same tags on first load (server/seo.js),
// so crawlers that don't run JavaScript still receive correct titles, descriptions and structured data.
import { useEffect } from 'react';
import { env } from './env.js';

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) { el?.remove(); return; }
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
}

export function useSeo({ title, description, path, image = '/brand/og-default.png', jsonLd, noindex = false }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | Qelvion Technologies` : 'Qelvion Technologies — Technology Beyond Expectations';
    document.title = fullTitle;
    const url = env.siteUrl.replace(/\/$/, '') + (path ?? location.pathname);
    const img = image.startsWith('http') ? image : env.siteUrl.replace(/\/$/, '') + image;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:image', img);
    setMeta('property', 'og:site_name', 'Qelvion Technologies');
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', img);
    let canon = document.head.querySelector('link[rel="canonical"]');
    if (!canon) { canon = document.createElement('link'); canon.rel = 'canonical'; document.head.appendChild(canon); }
    canon.href = url;
    document.head.querySelectorAll('script[data-q-jsonld]').forEach((s) => s.remove());
    for (const obj of [].concat(jsonLd || [])) {
      const s = document.createElement('script');
      s.type = 'application/ld+json'; s.dataset.qJsonld = '1';
      s.textContent = JSON.stringify(obj);
      document.head.appendChild(s);
    }
  }, [title, description, path, image, noindex, JSON.stringify(jsonLd || null)]);
}

export const breadcrumbLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: env.siteUrl.replace(/\/$/, '') + it.path })),
});

export const faqLd = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
