# Delivery phases

| Phase | Scope | Status in this release |
|---|---|---|
| 1 | Architecture, branding, website foundation | ✅ Delivered |
| 2 | Homepage, 10 service pages, about, contact, Demo Lab | ✅ Delivered |
| 3 | Commerce, ApexBuild, Business Suite demos | ✅ Delivered (with preview videos) |
| 4 | TaskPilot, Mobile, FlowSync demos | ✅ Delivered (with preview videos + showreel) |
| 5 | PostgreSQL, APIs, Spaces storage, admin dashboard | ✅ Delivered |
| 6 | M-Pesa & payment provider adapter | ✅ Implemented — needs your credentials + sandbox/live testing |
| 7 | Analytics, pixels, conversion APIs, attribution | ✅ Implemented — needs your IDs/tokens + verification |
| 8 | SEO, performance, accessibility, security | ✅ Implemented — run Lighthouse & a security review on staging |
| 9 | Testing, deployment, launch | 🔜 Follow docs/DEPLOYMENT.md and docs/LAUNCH-CHECKLIST.md |

## Recommended next steps
1. **Real portfolio:** as you complete client work (with permission), add case studies — real projects, real outcomes.
2. **Booking:** connect a scheduling tool (e.g. Cal.com) to the thank-you page so leads can book the consultation immediately; fire `consultation_booked` from its webhook.
3. **Lead nurturing:** a worker that sends a follow-up email/WhatsApp template 24h after an enquiry if status is still *new*.
4. **Native Android build** of the Qelvion Mobile concept (Kotlin/Jetpack Compose or React Native) to publish on Google Play as a showcase.
5. **Blog / guides** targeting search terms like "M-Pesa integration cost Kenya" and "custom ERP for distributors" to grow organic traffic.
6. **Redis-backed rate limiting** when you run more than one app instance.
