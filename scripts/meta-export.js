#!/usr/bin/env node
// Export Meta (Facebook/Instagram) marketing files from the terminal — same output as Admin → Marketing.
//
//   npm run meta:export                         # writes everything into exports/meta/
//   npm run meta:export -- --site https://qodatechnologies.com --out ~/Desktop/meta
//   npm run meta:export -- --only ads           # just the ad copy sheets
//   npm run meta:export -- --only catalog       # just the catalog feeds
//
// Prices for the catalog come from marketing/prices.json (created on first run). Meta requires a price on every
// catalog item, so only services with a "starting from" price are included. No server or login is needed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const { config } = await import('../server/config.js');
const { catalogRows, adRows, toCsv, CATALOG_COLUMNS } = await import('../server/marketing.js');
const { services } = await import('../src/content/services.js');

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] ? args[i + 1] : def; };
const siteUrl = opt('site', process.env.SITE_URL && /^https:/.test(process.env.SITE_URL) ? process.env.SITE_URL : 'https://qodatechnologies.com').replace(/\/$/, '');
const outDir = path.resolve(opt('out', 'exports/meta').replace(/^~(?=\/)/, process.env.HOME || '~'));
const only = opt('only', 'all');
const pricesFile = path.resolve(opt('prices', 'marketing/prices.json'));

const c = { g: (s) => `\x1b[32m${s}\x1b[0m`, y: (s) => `\x1b[33m${s}\x1b[0m`, b: (s) => `\x1b[1m${s}\x1b[0m`, d: (s) => `\x1b[2m${s}\x1b[0m` };
fs.mkdirSync(outDir, { recursive: true });
const write = (name, text) => { const f = path.join(outDir, name); fs.writeFileSync(f, text); return f; };
const show = (f) => (f.startsWith(root + path.sep) ? path.relative(root, f) : f);

if (!/^https:\/\//.test(siteUrl)) console.log(c.y(`! ${siteUrl} is not HTTPS — Meta can only fetch images/videos/links from your live https site.`));
console.log(c.b(`\nQoda → Meta export`) + c.d(`  (links point to ${siteUrl})\n`));

if (only === 'all' || only === 'ads') {
  for (const market of ['KE', 'INTL']) {
    const rows = adRows({ market, siteUrl });
    const f = write(`ad-copy-${market === 'KE' ? 'kenya' : 'international'}.csv`, toCsv(Object.keys(rows[0]), rows));
    console.log(`${c.g('✓')} Ad copy sheet (${market === 'KE' ? 'Kenya' : 'International'}): ${rows.length} ads → ${show(f)}`);
  }
}

if (only === 'all' || only === 'catalog') {
  if (!fs.existsSync(pricesFile)) {
    fs.mkdirSync(path.dirname(pricesFile), { recursive: true });
    const tpl = { _note: 'Starting-from prices per service. Leave null to skip a service in that feed. Meta requires a price on every catalog item.', KES: {}, USD: {} };
    for (const s of services) { tpl.KES[s.slug] = null; tpl.USD[s.slug] = null; }
    fs.writeFileSync(pricesFile, JSON.stringify(tpl, null, 2) + '\n');
    console.log(c.y(`! Created ${path.relative(root, pricesFile)} — add your starting prices there, then run this again for the catalog feeds.`));
  } else {
    const prices = JSON.parse(fs.readFileSync(pricesFile, 'utf8'));
    for (const currency of ['KES', 'USD']) {
      const rows = catalogRows({ currency, prices: prices[currency] || {}, siteUrl });
      if (!rows.length) { console.log(c.y(`! ${currency} catalog skipped — no prices set in ${path.relative(root, pricesFile)}`)); continue; }
      const f = write(`catalog-${currency.toLowerCase()}.csv`, toCsv(CATALOG_COLUMNS, rows));
      console.log(`${c.g('✓')} Catalog feed (${currency}): ${rows.length} services → ${show(f)}`);
    }
  }
}

const media = path.join(root, 'public', 'media', 'ads');
if (fs.existsSync(media)) console.log(`${c.g('✓')} Ad videos & images: ${fs.readdirSync(media).length} files in ${path.relative(root, media)}/`);
console.log(c.d(`\nNext: upload catalog-*.csv in Commerce Manager → Catalog → Data sources; see docs/META-MARKETING.md\n`));
void config;
