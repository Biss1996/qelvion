// Meta (Facebook/Instagram) marketing exports — shared by Admin → Marketing and `npm run meta:export`.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './config.js';
import { services } from '../src/content/services.js';
import { demoBySlug } from '../src/content/demos.js';
import { adCopy } from '../src/content/adcopy.js';

const csvCell = (x) => { const s = x == null ? '' : String(x); const safe = /^[=+\-@]/.test(s) ? `'${s}` : s; return `"${safe.replace(/"/g, '""')}"`; };
export const toCsv = (cols, rows) => [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n';
const utm = (market, slug, campaign) => `utm_source=facebook&utm_medium=paid_social&utm_campaign=${campaign}_${market.toLowerCase()}&utm_content=${slug}`;
export const adsDir = () => [path.join(ROOT, 'dist', 'media', 'ads'), path.join(ROOT, 'public', 'media', 'ads')].find((d) => fs.existsSync(d));
const adAsset = (file) => { const d = adsDir(); return !!d && fs.existsSync(path.join(d, file)); };
const videoTag = (demo, market) => `${demo.slug}${market === 'INTL' && demo.slug !== 'apexbuild' ? '-intl' : ''}`;

export const CATALOG_COLUMNS = ['id', 'title', 'description', 'availability', 'condition', 'price', 'link', 'image_link', 'brand', 'product_type', 'video[0].url', 'custom_label_0', 'custom_label_1'];

/** Meta catalog rows. Only services with a positive "starting from" price are included (price is mandatory). */
export function catalogRows({ currency = 'KES', prices = {}, siteUrl }) {
  const market = currency === 'USD' ? 'INTL' : 'KE';
  const rows = [];
  for (const s of services) {
    const price = Number(prices[s.slug]);
    if (!Number.isFinite(price) || price <= 0) continue;
    const demo = s.demo ? demoBySlug[s.demo] : null;
    const videoFile = demo ? `${videoTag(demo, market)}-4x5.mp4` : null;
    rows.push({
      id: `qelvion-${s.slug}`,
      title: s.name,
      description: `${s.intro} ${s.features.map((f) => f.t).join(' · ')}.`.slice(0, 5000),
      availability: 'in stock',
      condition: 'new',
      price: `${price.toFixed(2)} ${currency}`,
      link: `${siteUrl}/services/${s.slug}?${utm(market, s.slug, 'catalog')}`,
      image_link: `${siteUrl}/media/ads/${s.slug}-1x1.jpg`,
      brand: 'Qelvion Technologies',
      product_type: `Software development services > ${s.name}`,
      'video[0].url': videoFile && adAsset(videoFile) ? `${siteUrl}/media/ads/${videoFile}` : '',
      custom_label_0: market === 'KE' ? 'Kenya' : 'International',
      custom_label_1: demo ? demo.name : 'No demo',
    });
  }
  return rows;
}

/** Ad copy rows — column names follow Meta's bulk-import spreadsheet (Body = primary text, Title = headline). */
export function adRows({ market = 'KE', siteUrl }) {
  const countries = market === 'KE' ? 'KE' : 'US, GB, CA';
  return services.map((s) => {
    const c = adCopy[s.slug]; const copy = c[market];
    const demo = s.demo ? demoBySlug[s.demo] : null;
    const v = demo ? videoTag(demo, market) : null;
    const variant = c.lp === 'business-website' ? (market === 'KE' ? '?v=kenya' : '?v=us') : '';
    return {
      'Campaign Name': `Qelvion | ${market === 'KE' ? 'Kenya' : 'International'} | Leads`,
      'Ad Set Name': `${s.name} | ${countries}`,
      'Ad Name': `${s.slug} | ${demo ? 'demo video' : 'image'} | ${market}`,
      Body: copy.primary,
      Title: copy.headline,
      'Link Description': copy.description,
      Link: `${siteUrl}/lp/${c.lp}${variant}`,
      'URL Tags': utm(market, s.slug, 'leads'),
      'Call to Action': c.cta,
      'Video File Name (Reels/Stories 9:16)': v ? `${v}-9x16.mp4` : '',
      'Video File Name (Feed 4:5)': v ? `${v}-4x5.mp4` : '',
      'Image File Name (1:1)': `${s.slug}-1x1.jpg`,
      'Suggested Countries': countries,
    };
  });
}
