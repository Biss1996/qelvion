// Public, non-secret configuration exposed to the browser (VITE_* variables only).
// NEVER put API secrets, access tokens or passwords in VITE_* variables.
const e = (typeof import.meta !== 'undefined' && import.meta.env) || {};

export const env = {
  siteUrl: e.VITE_SITE_URL || 'https://qodatechnologies.com',
  gtmId: e.VITE_GTM_ID || '',
  ga4Id: e.VITE_GA4_ID || '',
  googleAdsId: e.VITE_GOOGLE_ADS_ID || '',
  googleAdsLeadLabel: e.VITE_GOOGLE_ADS_LEAD_LABEL || '',
  metaPixelId: e.VITE_META_PIXEL_ID || '',
  tiktokPixelId: e.VITE_TIKTOK_PIXEL_ID || '',
  // WhatsApp numbers in international format without "+" — e.g. 254712345678
  whatsappKE: e.VITE_WHATSAPP_KE || '254727783444',
  whatsappIntl: e.VITE_WHATSAPP_INTL || e.VITE_WHATSAPP_KE || '254727783444',
  phoneDisplay: e.VITE_PHONE_DISPLAY || '+254 727 783 444',
  contactEmail: e.VITE_CONTACT_EMAIL || 'hello@qodatechnologies.com',
  isDev: !!e.DEV,
};
