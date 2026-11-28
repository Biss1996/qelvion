# Deploy quickstart: GitHub → DigitalOcean

Run these on your machine (WSL/Ubuntu). Full detail is in `docs/DEPLOYMENT.md`.

## Part 1 — Push to GitHub (private repo)

```bash
cd ~/development/code/se-prep/private/qelvion

# 1. Make sure Git knows who you are (once per machine)
git config --global user.name  "Your Name"
git config --global user.email "you@qodatechnologies.com"

# 2. Start the repo and make the first commit
git init
git add .
git status            # CHECK: .env must NOT be listed. node_modules/, dist/, data/ must NOT be listed.
git commit -m "Qoda Technologies platform"
git branch -M main
```

Create the remote and push. Easiest with the GitHub CLI (`gh`):

```bash
# Install gh if needed:  sudo apt install gh
gh auth login                                   # choose GitHub.com → HTTPS → login in browser
gh repo create qelvion --private --source=. --remote=origin --push
```

Or, if you created an **empty private repo** on github.com by hand:

```bash
git remote add origin https://github.com/YOUR_GITHUB_USER/qelvion.git
git push -u origin main
```

Then create a staging branch too (production deploys from `main`, staging from `staging`):

```bash
git checkout -b staging && git push -u origin staging && git checkout main
```

> The repo is **private** and carries a proprietary `LICENSE`. Keep it private.
> The ad videos and demo clips (~25 MB) are committed as normal files — fine for now. If the repo later feels heavy, ask me about Git LFS.

## Part 2 — Deploy to DigitalOcean App Platform

### A. One-time edits to the app spec

Open `.do/app.yaml` and change `YOUR_GITHUB_USER/qelvion` to your real repo. Do the same in `.do/app.staging.yaml`. Check the `region` (`fra` Frankfurt, `lon` London, `nyc` New York).

### B. Create the app

**Dashboard way (simplest):**
1. [cloud.digitalocean.com](https://cloud.digitalocean.com) → **Apps → Create App → GitHub** → authorise → pick the `qelvion` repo, branch `main`.
2. When it detects the app, open **Edit → App Spec**, paste the contents of `.do/app.yaml`, save.
3. It will provision a **Managed PostgreSQL** database automatically (from the spec).

**CLI way:**
```bash
# Install doctl, then authenticate with a token from cloud.digitalocean.com → API → Tokens
doctl auth init
doctl apps create --spec .do/app.yaml
```

### C. Set the secrets

In **App → Settings → App-Level Environment Variables**, fill every value the spec marks `SECRET`. Generate the random ones with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Minimum to go live: `SESSION_SECRET`, `IP_HASH_SALT`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12+ chars), `PAYMENT_CALLBACK_SECRET`.
Leave `PAYMENT_PROVIDER=simulated` until your M-Pesa credentials are tested (see `docs/PAYMENTS.md`).

### D. Domain, then deploy

- **App → Settings → Domains → Add** `qodatechnologies.com` and `www.qodatechnologies.com`, then point your domain's DNS as DigitalOcean shows. HTTPS is automatic.
- Every `git push` to `main` now redeploys production automatically.

### E. Check it

```bash
curl https://qodatechnologies.com/api/health      # {"ok":true,...}
```

Then walk `docs/LAUNCH-CHECKLIST.md`.

## Updating later

```bash
git add .
git commit -m "what changed"
git push          # production redeploys on its own
```
