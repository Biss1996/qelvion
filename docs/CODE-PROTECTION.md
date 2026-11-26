# Protecting the code

## The honest reality

A website's **frontend** (the React app) is downloaded and run by every visitor's browser. That means **it can never be fully hidden** — anyone can open DevTools and read the shipped JavaScript. This is true of every website in the world, including banks and Google. No tool changes that; "anti-decompile" for frontend code only makes reading *harder*, never impossible.

What actually protects your business isn't hiding the frontend — it's keeping the **valuable logic and all secrets on the server**, where visitors never see them.

## What this project already does

**1. The backend is never shipped to the browser.** Everything in `server/` stays on DigitalOcean. That includes the parts worth protecting:
- M-Pesa / card payment verification and the provider adapters
- Server-side conversion forwarding (Meta/TikTok/GA4 tokens)
- Lead handling, spam rules, admin auth, the database
- All API keys, passwords and secrets (in environment variables, never in `VITE_*`)

A competitor who reads your frontend learns how the *buttons* look, not how payments are verified or how your data is stored.

**2. The frontend is minified.** `npm run build` runs esbuild, which renames every variable to one or two letters, strips all comments and whitespace, and drops `console.log`/`debugger`. The result (see the sample after a build in `dist/assets/`) is a wall of `import{a as Uf}from"./chunk-..."` — legal to read, but useless to a casual copier.

**3. No source maps in production.** Source maps would map the minified code back to your original files. `vite.config.js` sets `sourcemap: false`, so they are never generated or uploaded.

**4. The demos hold no real logic.** The Demo Lab runs on fake seed data in the visitor's browser by design — there's nothing confidential in it to protect.

## What you should NOT do

- **Heavy obfuscation** (javascript-obfuscator and similar) for a React app: it bloats the bundle 2–5×, slows the site, can break React, and a determined person still reverses it in an afternoon. The cost isn't worth the near-zero benefit. Minification (already on) is the right level.
- **Relying on the frontend for security.** Never trust anything the browser sends. The server already re-validates every request, which is why reading the frontend gives an attacker no advantage.

## Legal protection (the real protection)

Code is protected by **copyright and contract**, not by obfuscation:
- You own this code. Keep the GitHub repository **private**.
- `LICENSE` marks it as proprietary ("all rights reserved"), so no one may reuse it.
- When you take on staff or subcontractors, use NDAs and an IP-assignment clause.

## If you ever need more

- Put the site behind **Cloudflare** (free): hides your server's real IP, blocks bots and scrapers, and adds a WAF.
- Enable **rate limiting** (already in the app) and monitor the audit log for abuse.
- For a specific algorithm you truly must hide, move it behind an API endpoint so it runs on the server and the browser only sees the result.
