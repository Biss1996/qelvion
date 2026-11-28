# Launch checklist

## Business details
- [ ] Real WhatsApp numbers (`VITE_WHATSAPP_KE`, `VITE_WHATSAPP_INTL`), phone display and contact email
- [ ] Business hours and location in `src/content/site.js`
- [ ] Professional mailbox `hello@qodatechnologies.com` working (MX, SPF, DKIM, DMARC)
- [ ] Privacy Policy and Terms reviewed by a lawyer (Kenya Data Protection Act; GDPR/UK GDPR/CCPA if targeting those markets); register with the ODPC if required
- [ ] Review all copy in `src/content/` — no invented claims, prices or testimonials
- [ ] Replace the placeholder logo SVG if you have final brand files (`public/brand/`, `src/components/Logo.jsx`)

## Infrastructure
- [ ] Production and staging apps created from `.do/*.yaml`
- [ ] `SESSION_SECRET`, `IP_HASH_SALT`, `ADMIN_*`, `PAYMENT_CALLBACK_SECRET` set (encrypted)
- [ ] Custom domain + HTTPS active; `www` redirects
- [ ] Database backup restore tested
- [ ] Spaces bucket private, CORS configured, upload tested
- [ ] Admin alerts arrive (Resend email and/or webhook) — submit a test enquiry

## Security
- [ ] Log in to `/admin` with your own account; development account not present
- [ ] Create a second `viewer` account and confirm it cannot edit
- [ ] `npm audit` reviewed after `npm install`
- [ ] Security headers verified (e.g. securityheaders.com)

## Tracking (see docs/TRACKING.md)
- [ ] GA4 / GTM / Google Ads IDs set; Ads lead conversion label set
- [ ] Meta Pixel + CAPI token; TikTok Pixel + Events API token
- [ ] Verified with `?q_debug=1`, dry-run payloads, then platform test-event tools
- [ ] Deduplication confirmed in Meta & TikTok
- [ ] Consent banner behaviour checked (no pixels before consent)

## SEO & performance
- [ ] `SITE_URL` / `VITE_SITE_URL` = https://qodatechnologies.com
- [ ] Submit `https://qodatechnologies.com/sitemap.xml` in Google Search Console; verify domain
- [ ] Lighthouse run on home, a service page, Demo Lab and a landing page (target 90+)
- [ ] Google Business Profile created and linked

## Payments (only if accepting real payments)
- [ ] Daraja / aggregator credentials in production, go-live approved
- [ ] One real low-value payment and one cancellation tested end-to-end

## Demos
- [ ] Click through all six demos on a phone and a desktop
- [ ] Re-record preview videos if you changed the demos (`scripts/record-demos.py`)
