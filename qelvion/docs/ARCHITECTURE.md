# Architecture

## Overview

```
                    ┌───────────────────────── DigitalOcean ─────────────────────────┐
 Visitors ──HTTPS──▶│ App Platform (Node 22)                                         │
 (web/mobile)       │  ┌─────────────────────────────────────────────────────────┐   │
                    │  │ Express server                                          │   │
                    │  │  • static React build (Vite) + per-route SEO injection   │   │
                    │  │  • /api  leads · events · payments · uploads · admin     │   │
                    │  │  • security headers, rate limits, CSRF, audit log        │   │
                    │  └───────┬──────────────────┬──────────────────┬───────────┘   │
                    │          │                  │                  │               │
                    │   Managed PostgreSQL   Spaces (private)   Spaces CDN (media)   │
                    └──────────┼──────────────────┼──────────────────────────────────┘
                               │                  │
        Outbound (server-side only, secrets never in the browser):
          • Safaricom Daraja / PayHero / HashPay  ◀── callbacks ──  /api/payments/callback/:provider/:secret
          • Meta Conversions API · TikTok Events API · GA4 Measurement Protocol
          • Resend (email) · Slack/Discord webhook (admin alerts)
```

One deployable service keeps hosting simple and cheap at launch. The code is split so the API, demos and admin can be separated into independent services later without a rewrite.

## Frontend

- **React 19 + Vite + Tailwind CSS v4.** Brand tokens (colours, fonts, animations) live in `src/styles.css` under `@theme`.
- **Routing:** a small in-house History-API router (`src/lib/router.jsx`) instead of React Router — it covers everything the site needs (params, links, scroll restoration) in ~100 lines and keeps the marketing bundle smaller. Swapping in React Router later is mechanical.
- **Animation:** CSS transitions + IntersectionObserver reveals (`useReveal`) instead of Framer Motion, keeping JavaScript light; `prefers-reduced-motion` is respected.
- **Icons:** Lucide icons via `react-icons/lu`.
- **Code splitting:** each demo and the admin area are lazy-loaded chunks. Marketing pages never download demo/admin code.
- **Content as data:** `src/content/*.js` is plain data imported by both the React app and the server (for SEO tags and sitemap), so copy changes update both automatically.

### Demo Lab

Each demo in `src/demos/<name>/` is a self-contained module with its own visual identity, seed data and state. State is stored in the visitor's browser under `qdemo:<name>:*`, so demos are safe to share publicly: no visitor can see or modify another visitor's data, and **Reset demo** restores the original seed instantly.

`DemoRunner.jsx` wraps every demo with: the "DEMO · sample data · no real payments" bar, Reset, the **Build Something Similar** drawer (enquiry form with service pre-selected), and `demo_view` / `demo_interaction` / `demo_cta_click` tracking.

M-Pesa checkouts in demos (Commerce, TaskPilot) and the simulation on `/mpesa-integration` call the **real server payment pipeline** with the `simulated` provider, which acknowledges, then delivers a Daraja-shaped callback over HTTP a few seconds later — exactly the same verification code path a live integration uses.

To deploy a demo separately later: move its folder into its own Vite app, keep `DemoRunner`'s bar/CTA, and point the Demo Lab link at the new URL.

## Backend

- **Express 5**, ES modules, no ORM. Security-relevant pieces (validation, rate limiting, password hashing, CSRF, headers, S3 signing) are implemented in small, auditable modules under `server/lib/` rather than pulled from many dependencies.
- **Database:** PostgreSQL in production (DigitalOcean Managed PostgreSQL). For zero-setup local development, if `DATABASE_URL` is empty the same SQL runs on an embedded SQLite file via `node:sqlite`. Queries are written once in PostgreSQL syntax with `$1` placeholders; migrations exist for both engines (`server/db/migrations/{postgres,sqlite}`).
- **Migrations** run automatically at start-up and are tracked in `schema_migrations`.

### Data model

| Table | Purpose |
|---|---|
| `admin_users` | administrators: email, scrypt password hash, role (`owner`/`admin`/`viewer`), active flag |
| `sessions` | server-side sessions (only a SHA-256 of the token is stored) + CSRF token |
| `leads` | enquiries: contact details, service, budget, status pipeline, first/last-touch UTMs, click IDs, consent, follow-up date, spam flag, idempotency key |
| `lead_notes` | internal notes per lead |
| `events` | first-party event log with per-platform forwarding results (tracking diagnostics) |
| `payments` | payment transactions: provider, context (demo/live), amount, status, CheckoutRequestID, receipt, raw callback, verification time |
| `audit_logs` | who did what, when (logins, status changes, exports, payment requests, user changes) |
| `notifications` | every admin-alert attempt and its result |

Indexes cover the dashboard queries (date, status, service, source/medium/campaign, follow-ups, event names).

## Security model

- **Secrets** are only read server-side from environment variables. `VITE_*` variables are public by design and contain no secrets.
- **Admin auth:** scrypt password hashing; random 256-bit session tokens in `HttpOnly`, `Secure`, `SameSite=Strict` cookies (`__Host-` prefix in production); server-side session table; 12-hour expiry; login rate limiting; timing-safe comparisons.
- **CSRF:** per-session token required in `X-CSRF-Token` for every state-changing admin request, plus an Origin check on all `/api` writes.
- **Authorisation:** role checks on every admin route (`viewer` is read-only; only `owner` manages users).
- **Input validation & sanitisation** on every public endpoint; parameterised SQL everywhere; CSV export guards against formula injection.
- **Headers:** CSP, HSTS (production), X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, COOP. (`'unsafe-inline'` scripts are allowed for GTM compatibility — remove it if you don't use GTM custom HTML tags.)
- **Spam:** honeypot field, minimum fill time, per-IP rate limits, idempotency keys and duplicate detection (same email + service within 10 minutes).
- **Uploads:** browser uploads straight to a **private** Spaces bucket using 5-minute presigned PUT URLs with signed `Content-Length`, allow-listed file types (PDF/DOC/DOCX/PNG/JPG, ≤10 MB); admins view files through 60-second presigned GET URLs (audited).
- **Payments:** the public endpoint can only start *demo* (simulated) payments; live STK requests are created by authenticated admins (or by your own server code). Callbacks are authenticated by a secret URL segment, matched to a pending transaction, checked for amount and receipt, cross-checked with a provider status query where supported, and processed idempotently.
- **Privacy:** IP addresses are stored only as salted hashes; ad platforms receive SHA-256-hashed email/phone only with marketing consent; free-text fields are never sent to ad platforms.
- **Audit log** of administrator actions.

Rate limiting is in-memory per instance. If you scale to multiple instances, move it to PostgreSQL or DigitalOcean Managed Caching (Redis/Valkey).

## Scaling path

1. **More traffic:** increase App Platform instance size/count; move rate limits to Redis; serve `/media` from Spaces CDN.
2. **More products:** split demos/admin into separate App Platform components; the API is already namespaced.
3. **Background work:** add an App Platform *worker* component for email sequences, reconciliation jobs and reports (the `notifications` table can act as an outbox).
4. **CMS:** content is Git-managed today (reviewable, versioned). If non-technical editors need it, back `src/content` with database tables and admin forms.
