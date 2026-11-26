import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { config, ROOT } from './config.js';
import { securityHeaders, sameOrigin } from './lib/security.js';
import { router as publicRouter } from './routes/public.js';
import { router as adminRouter } from './routes/admin.js';
import { renderHead, sitemapXml, robotsTxt } from './seo.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', 1); // App Platform sits behind a load balancer

  app.use(securityHeaders());
  if (config.noindex) app.use((req, res, next) => { res.setHeader('X-Robots-Tag', 'noindex, nofollow'); next(); });
  app.use(express.json({ limit: '100kb', type: ['application/json', 'text/plain'] }));
  app.use('/api', sameOrigin);
  app.use('/api', (req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
  app.use('/api', publicRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  app.get('/sitemap.xml', (req, res) => { res.setHeader('Content-Type', 'application/xml'); res.setHeader('Cache-Control', 'public, max-age=3600'); res.send(sitemapXml()); });
  app.get('/robots.txt', (req, res) => { res.setHeader('Content-Type', 'text/plain'); res.send(robotsTxt()); });

  // ---- Static frontend (production build)
  const dist = path.join(ROOT, 'dist');
  const hasDist = fs.existsSync(path.join(dist, 'index.html'));
  if (hasDist) {
    app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y', index: false }));
    app.use(express.static(dist, { index: false, maxAge: '1h' }));
    const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      if (path.extname(req.path)) return res.status(404).send('Not found'); // missing asset, don't serve HTML
      const { head, status } = renderHead(req.path);
      const html = template.replace(/<!--app-head-->[\s\S]*?<!--\/app-head-->/, head);
      res.status(status).setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(html);
    });
  } else {
    app.get('/', (req, res) => res.type('text').send('Qelvion API is running. In development open http://localhost:5173 (Vite). For production run `npm run build` first.'));
  }

  // ---- Errors
  app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
    const status = err.status || 500;
    if (status >= 500) console.error('[error]', req.method, req.path, err);
    res.status(status).json({ error: status >= 500 ? 'Something went wrong on our side. Please try again.' : err.message, details: err.details });
  });
  return app;
}
