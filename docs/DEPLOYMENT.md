# Deploying to DigitalOcean

All core infrastructure runs on DigitalOcean: **App Platform** (hosting), **Managed PostgreSQL** (database) and **Spaces** (file storage + CDN).

## 1. Put the code on GitHub

```bash
git init && git add . && git commit -m "Qoda platform"
git branch -M main
git remote add origin git@github.com:YOUR_GITHUB_USER/qelvion.git
git push -u origin main
git checkout -b staging && git push -u origin staging && git checkout main
```

## 2. Create the apps

Edit `.do/app.yaml` and `.do/app.staging.yaml`: replace `YOUR_GITHUB_USER/qelvion` and check the region (`fra` = Frankfurt; `lon` = London; `nyc` = New York).

With the [doctl CLI](https://docs.digitalocean.com/reference/doctl/):

```bash
doctl apps create --spec .do/app.staging.yaml
doctl apps create --spec .do/app.yaml
```

Or in the dashboard: **Apps → Create App → GitHub → qelvion**, then **App Spec → Edit** and paste the spec.

Each spec provisions its own PostgreSQL database and injects `DATABASE_URL` and `DATABASE_CA_CERT` automatically. Staging uses a smaller dev database, `NOINDEX=true` (hidden from search engines) and `TRACKING_DRY_RUN=true`.

## 3. Set secrets

In **App → Settings → App-Level Environment Variables**, fill every variable marked `SECRET` in the spec (encrypted at rest). Generate random values with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Minimum for launch: `SESSION_SECRET`, `IP_HASH_SALT`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12+ characters), `PAYMENT_CALLBACK_SECRET`.

The server **refuses to start in production** without a strong `SESSION_SECRET` or without `DATABASE_URL`, so misconfiguration fails loudly instead of silently.

`VITE_*` variables are baked into the frontend at **build time** — redeploy after changing them.

## 4. Spaces (private uploads)

1. **Spaces Object Storage → Create Bucket** (same region), name it e.g. `qelvion-private`, **File Listing: Restricted**.
2. **API → Spaces Keys → Generate New Key**; set `SPACES_KEY` / `SPACES_SECRET`.
3. Bucket **Settings → CORS**: origin `https://qodatechnologies.com`, methods `PUT, GET`, allowed headers `*`, max age `3000`.
4. Optional: a second public bucket with CDN for large media; set `SPACES_CDN_URL` and move `public/media` there.

When `SPACES_*` are set, the enquiry form automatically shows the attachment field.

## 5. Domain & HTTPS

App → **Settings → Domains → Add Domain** (`qodatechnologies.com`, `www.qodatechnologies.com`). Either let DigitalOcean manage DNS (point your registrar's nameservers to `ns1/ns2/ns3.digitalocean.com`) or add the CNAME it shows. Certificates are issued and renewed automatically.

Professional email (`hello@qodatechnologies.com`): use Google Workspace or Microsoft 365 and add their MX/SPF/DKIM records. Add Resend's DNS records to send notification email from your domain.

## 6. Health, logs and monitoring

- Health check: `GET /api/health` (database connectivity). App Platform restarts unhealthy instances.
- Logs: App → **Runtime Logs** (or `doctl apps logs <APP_ID> --type run --follow`).
- Alerts: the spec enables deployment/domain failure alerts; add CPU/memory alerts in **Insights**.
- Database backups: Managed PostgreSQL takes daily backups with 7-day point-in-time recovery. Test a restore into a new cluster before launch.

## 7. Release flow

1. Merge to `staging` → auto-deploys to staging.qodatechnologies.com → test (including tracking in dry-run mode and M-Pesa sandbox).
2. Merge `staging` → `main` → auto-deploys production.
3. Roll back from **App → Activity → previous deployment → Rollback**.
