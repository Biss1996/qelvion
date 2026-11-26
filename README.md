# Qelvion Technologies — Website, Demo Lab & Lead Platform

**Technology Beyond Expectations.**

A production-ready commercial platform for Qelvion Technologies:

- **Marketing website** — homepage, 10 service pages, Demo Lab, M-Pesa page, 7 market/solution pages, 7 paid-campaign landing pages, about, contact, legal.
- **Demo Lab** — six fully interactive demo applications, each with preview videos, reset button, "Build Something Similar" CTA and a pre-filled enquiry form. Every demo has a **Kenya (KES · M-Pesa)** and **International (USD · card)** mode — switch in the demo bar or link with `?region=ke|intl`.
- **Lead platform** — validated enquiry form → PostgreSQL → admin notification → conversion event, with spam and duplicate protection and first/last-touch campaign attribution.
- **Marketing kit** — Admin → Marketing exports a Meta services catalog (CSV, KES or USD) and an ad copy sheet; 22 ready-made ad videos (9:16 Reels/Stories + 4:5 Feed, Kenya and international) and 1:1 images in `public/media/ads/`.
- **Admin dashboard** — enquiries pipeline, notes, follow-ups, attribution report, tracking diagnostics, payments, audit log, users and roles.
- **M-Pesa payments** — provider adapter (Simulated, Safaricom Daraja, PayHero, HashPay) with server-side callback verification.
- **Measurement** — consent-aware GA4 / GTM / Google Ads / Meta Pixel / TikTok Pixel, plus server-side Meta Conversions API, TikTok Events API and GA4 Measurement Protocol, deduplicated by event ID.
- **SEO** — server-rendered titles, descriptions, canonical URLs, Open Graph, JSON-LD, sitemap.xml, robots.txt and real 404 status codes.
- **DigitalOcean-ready** — App Platform specs for production and staging, Managed PostgreSQL, private Spaces uploads with signed URLs.

---

## Quick start (local)

Requirements: **Node.js 22.5 or newer** (`node -v`). Nothing else — no database to install.

```bash
cd qelvion
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev
```

Open:

| What | URL |
|---|---|
| Website | http://localhost:5173 |
| Demo Lab | http://localhost:5173/demos |
| Admin | http://localhost:5173/admin |
| API health | http://localhost:8787/api/health |

**First admin login.** If you leave `ADMIN_EMAIL` / `ADMIN_PASSWORD` empty in `.env`, a development login is created and printed in the terminal:
`admin@qelvion.local` / `ChangeMe-Qelvion-2026!` — set your own in `.env` before sharing anything.

**Sample enquiries.** `npm run db:seed` adds eight clearly marked `[SAMPLE]` enquiries (all `@example.com`) so the admin dashboard has something to show. Never run it on production.

### Production mode on your machine

```bash
npm run build      # builds the frontend into dist/
npm start          # serves website + API on http://localhost:8787
```

### Using PostgreSQL locally (optional)

Locally the app uses an embedded SQLite file (`data/qelvion-dev.sqlite`) so it runs with zero setup. To match production exactly:

```bash
docker compose up -d
# in .env:
DATABASE_URL=postgres://qelvion:qelvion@localhost:5432/qelvion
```

Migrations run automatically on start (`npm run db:migrate` to run them manually).

### Tests

```bash
npm test
```

---

## Project structure

```
qelvion/
├── index.html                 # HTML shell (server injects per-page SEO tags)
├── vite.config.js             # React + Tailwind v4, /api proxy in dev
├── src/
│   ├── main.jsx, App.jsx      # entry + routes (demos & admin are code-split)
│   ├── styles.css             # Tailwind theme: brand colours, fonts, components
│   ├── content/               # ← EDIT COPY HERE: services, demos, markets, campaigns, site info
│   ├── lib/                   # router, tracking, attribution, consent, SEO, API client
│   ├── components/            # header, footer, enquiry form, M-Pesa simulator, consent banner…
│   ├── pages/                 # marketing pages + admin/
│   └── demos/                 # six independent demo apps (commerce, apexbuild, suite, taskpilot, mobile, flowsync)
├── server/
│   ├── index.js, app.js       # Express app, security headers, static hosting, SEO injection
│   ├── config.js              # all environment configuration
│   ├── db/                    # PostgreSQL / SQLite adapter, migrations, seed
│   ├── routes/                # public.js (leads, events, uploads, payments) · admin.js
│   ├── payments/              # provider adapters + verification service
│   ├── tracking/forward.js    # Meta CAPI, TikTok Events API, GA4 MP
│   ├── lib/                   # auth, security, validation, audit, notifications, Spaces signing
│   └── tests/                 # node:test unit tests
├── public/
│   ├── brand/                 # logo, favicon, app icon, social share image
│   └── media/demos/           # demo preview videos (MP4) + posters + showreel
├── scripts/
│   ├── dev.js                 # runs API + Vite together (cross-platform)
│   └── record-demos.py        # re-records the demo preview videos with Playwright
├── .do/                       # DigitalOcean App Platform specs (production + staging)
├── docker-compose.yml         # optional local PostgreSQL
└── docs/                      # architecture, deployment, tracking, payments, launch checklist, pitch guide
```

## Editing content

All marketing copy lives in `src/content/`:

- `site.js` — company info, navigation, process, principles, budget ranges
- `services.js` — the 10 service pages (headline, problems, features, FAQ, related services, SEO)
- `demos.js` — Demo Lab entries
- `markets.js` — market/solution pages (Kenya, US, UK/Canada, SaaS, automation…)
- `campaigns.js` — paid landing pages at `/lp/<slug>` with ad-matched variants (`?v=<variant>`)

Contact numbers, WhatsApp lines and tracking IDs are set through `VITE_*` variables in `.env`.

## Documentation

| Doc | What's in it |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System architecture, data model, security model, design decisions |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Step-by-step DigitalOcean deployment (App Platform, PostgreSQL, Spaces, domain) |
| [docs/TRACKING.md](docs/TRACKING.md) | GA4/GTM/Google Ads/Meta/TikTok setup, event taxonomy, how to verify before spending on ads |
| [docs/PAYMENTS.md](docs/PAYMENTS.md) | M-Pesa Daraja / PayHero / HashPay configuration and go-live |
| [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md) | Everything to tick before launch |
| [docs/PITCH-GUIDE.md](docs/PITCH-GUIDE.md) | How to walk a client through the Demo Lab |
| [docs/META-MARKETING.md](docs/META-MARKETING.md) | Meta catalog CSV, ad copy sheet, Reels/Feed ad videos and a launch plan |
| [docs/DEPLOY-QUICKSTART.md](docs/DEPLOY-QUICKSTART.md) | Push to GitHub + deploy to DigitalOcean, step by step |
| [docs/CODE-PROTECTION.md](docs/CODE-PROTECTION.md) | What can and can't be protected, and how this project does it |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Phases delivered and recommended next steps |

## Honest status of integrations

Everything runs locally out of the box. These integrations are **implemented but not live** until you add real credentials and test them:

- M-Pesa via Daraja / PayHero / HashPay (the **simulated** provider is active by default; demos always use it). Demo card payments use a simulated card gateway; for real international card payments add a Paystack / Pesapal / Flutterwave / Stripe adapter in `server/payments/adapters.js`.
- Meta Conversions API, TikTok Events API, GA4 Measurement Protocol (`TRACKING_DRY_RUN=true` lets you inspect payloads first)
- Email (Resend) and webhook notifications
- DigitalOcean Spaces uploads

The Admin → **Settings** page shows which integrations have credentials configured.
