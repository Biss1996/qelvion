# Analytics, advertising & attribution

## Event taxonomy

| Event | Fired when | Google | Meta | TikTok | Server-side |
|---|---|---|---|---|---|
| `page_view` | every route change | GA4 event | `PageView` | `page()` | logged |
| `service_view` | a service page opens | GA4 | `ViewContent` | `ViewContent` | CAPI/Events API |
| `demo_view` | a demo app opens | GA4 | `ViewContent` | `ViewContent` | CAPI/Events API |
| `demo_interaction` | meaningful actions inside demos (first 5 per demo/session to ad platforms) | GA4 | custom `DemoInteraction` | — | logged |
| `demo_cta_click` | "Build Something Similar" | GA4 | custom `DemoCTAClick` | `ClickButton` | CAPI/Events API |
| `whatsapp_click` | any WhatsApp button | GA4 | `Contact` | `Contact` | CAPI/Events API |
| `contact_form_start` | first focus in an enquiry form | GA4 | custom `ContactFormStart` | — | logged |
| `lead_submit` | consultation enquiry saved | GA4 + Ads conversion | `Lead` | `SubmitForm` | CAPI/Events API with hashed email & phone |
| `quote_requested` | quote-intent enquiry saved (service pages, LPs) | GA4 + Ads conversion | `Lead` | `SubmitForm` | as above |
| `qualified_lead` | admin marks a lead *Qualified* | GA4 MP | `QualifiedLead` | `QualifiedLead` | offline conversion |
| `consultation_booked` | admin marks *Consultation booked* | GA4 MP | `Schedule` | `Schedule` | offline conversion |

Browser and server events share the same `event_id`, so Meta and TikTok **deduplicate** them.

## Consent

The consent banner offers *Essential only*, *Accept all* or *Customise* (Analytics / Marketing). Google Consent Mode v2 defaults to denied; Meta and TikTok pixels load **only** after marketing consent. Server-side forwarding checks the same consent stored with each event/lead. Visitors can reopen the banner from **Cookie settings** in the footer.

## Configuration

Browser (public, build-time): `VITE_GTM_ID`, `VITE_GA4_ID`, `VITE_GOOGLE_ADS_ID`, `VITE_GOOGLE_ADS_LEAD_LABEL`, `VITE_META_PIXEL_ID`, `VITE_TIKTOK_PIXEL_ID`.
Server (secret): `META_CAPI_ACCESS_TOKEN`, `TIKTOK_ACCESS_TOKEN`, `GA4_API_SECRET` (+ the matching pixel/measurement IDs).

Use **either** GTM **or** direct GA4 (`VITE_GA4_ID`) for GA4 page views — not both — to avoid double counting. If you use GTM, build GA4/Ads tags on the `dataLayer` events listed above (each carries `event_id`).

## Attribution

On every visit the site records UTM parameters, Google (`gclid`, `gbraid`, `wbraid`), Meta (`fbclid` → `fbc`) and TikTok (`ttclid`) click IDs, landing page and referrer. It keeps:

- **First touch** — the first campaign/referrer that brought the visitor (90 days)
- **Last touch** — the most recent *non-direct* source

Both are saved with every enquiry. **Admin → Attribution** shows leads, qualified leads, bookings and wins per source/medium/campaign under either model — so you can see which ads produce customers, not just clicks.

## Verify before spending on ads

1. Set `TRACKING_DRY_RUN=true` and IDs/tokens in staging.
2. Open any page with `?q_debug=1` — an on-page **Tracking debugger** lists every event, its `event_id`, consent state and which pixels loaded. (`?q_debug=0` turns it off.)
3. Accept cookies, browse a service page, open a demo, click WhatsApp, submit an enquiry.
4. **Admin → Tracking events** shows each server event and the exact payload that *would* be sent to Meta/TikTok/GA4.
5. Switch dry-run off, set `META_TEST_EVENT_CODE` / `TIKTOK_TEST_EVENT_CODE`, and confirm events arrive in **Meta Events Manager → Test events** and **TikTok Events Manager → Test events** with "Deduplicated" status. Use **GA4 DebugView** and **Google Tag Assistant** for Google.
6. Remove the test codes, then launch campaigns.

## Campaign landing pages

`/lp/<slug>` pages have a single goal (the enquiry form), minimal navigation, a matching demo video and are `noindex`. Match the ad's promise with a variant:

```
https://qodatechnologies.com/lp/mpesa-integration?v=shop&utm_source=facebook&utm_medium=paid_social&utm_campaign=mpesa-nov
https://qodatechnologies.com/lp/business-website?v=kenya&utm_source=google&utm_medium=cpc&utm_campaign=ke-websites
```

Add pages and variants in `src/content/campaigns.js`.
