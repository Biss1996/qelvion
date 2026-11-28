import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Minimal .env loader (no dependency). Real environment variables always win.
(function loadDotEnv() {
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!m || line.trim().startsWith('#')) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
})();

const e = process.env;
if (!e.NODE_ENV && process.argv.includes('--prod')) e.NODE_ENV = 'production';
const bool = (v, d = false) => (v === undefined || v === '' ? d : ['1', 'true', 'yes', 'on'].includes(String(v).toLowerCase()));

export const config = {
  env: e.NODE_ENV || 'development',
  isProd: e.NODE_ENV === 'production',
  port: Number(e.PORT || 8787),
  siteUrl: (e.SITE_URL || e.VITE_SITE_URL || 'http://localhost:5173').replace(/\/$/, ''),
  publicApiUrl: (e.PUBLIC_API_URL || e.SITE_URL || `http://localhost:${e.PORT || 8787}`).replace(/\/$/, ''),
  trustProxy: bool(e.TRUST_PROXY, e.NODE_ENV === 'production'),
  noindex: bool(e.NOINDEX, false), // true on staging: blocks search engines from indexing the site

  databaseUrl: e.DATABASE_URL || '',
  databaseSsl: e.DATABASE_SSL || (e.DATABASE_URL?.includes('ondigitalocean.com') ? 'require' : ''),
  databaseCaCert: e.DATABASE_CA_CERT || '',
  sqlitePath: e.SQLITE_PATH || path.join(ROOT, 'data', 'qelvion-dev.sqlite'),

  sessionSecret: e.SESSION_SECRET || '',
  ipHashSalt: e.IP_HASH_SALT || e.SESSION_SECRET || 'dev-salt',
  admin: { email: e.ADMIN_EMAIL || '', password: e.ADMIN_PASSWORD || '', name: e.ADMIN_NAME || 'Administrator' },

  notify: {
    adminEmail: e.ADMIN_NOTIFY_EMAIL || e.ADMIN_EMAIL || '',
    webhookUrl: e.ADMIN_WEBHOOK_URL || '',
    resendKey: e.RESEND_API_KEY || '',
    fromEmail: e.NOTIFY_FROM_EMAIL || 'Qoda Website <notifications@qodatechnologies.com>',
  },

  spaces: {
    key: e.SPACES_KEY || '', secret: e.SPACES_SECRET || '', bucket: e.SPACES_BUCKET || '',
    region: e.SPACES_REGION || 'fra1',
    endpoint: (e.SPACES_ENDPOINT || (e.SPACES_REGION ? `https://${e.SPACES_REGION}.digitaloceanspaces.com` : '')).replace(/\/$/, ''),
    cdnUrl: (e.SPACES_CDN_URL || '').replace(/\/$/, ''),
  },

  payments: {
    provider: e.PAYMENT_PROVIDER || 'simulated', // simulated | daraja | payhero | hashpay
    callbackSecret: e.PAYMENT_CALLBACK_SECRET || '',
    daraja: {
      env: e.DARAJA_ENV || 'sandbox',
      consumerKey: e.DARAJA_CONSUMER_KEY || '', consumerSecret: e.DARAJA_CONSUMER_SECRET || '',
      shortcode: e.DARAJA_SHORTCODE || '', passkey: e.DARAJA_PASSKEY || '',
      transactionType: e.DARAJA_TRANSACTION_TYPE || 'CustomerPayBillOnline', // or CustomerBuyGoodsOnline for Till
      partyB: e.DARAJA_PARTY_B || '', // Till number when using Buy Goods (defaults to shortcode)
    },
    payhero: { basicAuth: e.PAYHERO_BASIC_AUTH || '', channelId: e.PAYHERO_CHANNEL_ID || '', baseUrl: e.PAYHERO_BASE_URL || 'https://backend.payhero.co.ke/api/v2' },
    hashpay: { baseUrl: e.HASHPAY_BASE_URL || '', apiKey: e.HASHPAY_API_KEY || '', accountId: e.HASHPAY_ACCOUNT_ID || '' },
  },

  tracking: {
    metaPixelId: e.META_PIXEL_ID || e.VITE_META_PIXEL_ID || '',
    metaAccessToken: e.META_CAPI_ACCESS_TOKEN || '',
    metaTestCode: e.META_TEST_EVENT_CODE || '',
    metaApiVersion: e.META_API_VERSION || 'v21.0',
    tiktokPixelId: e.TIKTOK_PIXEL_ID || e.VITE_TIKTOK_PIXEL_ID || '',
    tiktokAccessToken: e.TIKTOK_ACCESS_TOKEN || '',
    tiktokTestCode: e.TIKTOK_TEST_EVENT_CODE || '',
    ga4Id: e.GA4_MEASUREMENT_ID || e.VITE_GA4_ID || '',
    ga4ApiSecret: e.GA4_API_SECRET || '',
    dryRun: bool(e.TRACKING_DRY_RUN, false),
  },
};

export function assertProductionConfig(log = console) {
  const problems = [];
  if (!config.isProd) return problems;
  if (!config.sessionSecret || config.sessionSecret.length < 32) problems.push('SESSION_SECRET must be set to a random string of at least 32 characters.');
  if (!config.databaseUrl) problems.push('DATABASE_URL is not set — production must use DigitalOcean Managed PostgreSQL (embedded SQLite is for local development only).');
  if (!config.payments.callbackSecret && config.payments.provider !== 'simulated') problems.push('PAYMENT_CALLBACK_SECRET is required for live payment callbacks.');
  for (const p of problems) log.error(`[config] ${p}`);
  return problems;
}
