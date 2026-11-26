import { config, assertProductionConfig } from './config.js';
import { connect, migrate } from './db/index.js';
import { ensureFirstAdmin, purgeExpiredSessions } from './lib/auth.js';
import { expireStale } from './payments/service.js';
import { createApp } from './app.js';

const log = console;

async function main() {
  const problems = assertProductionConfig(log);
  if (problems.length && process.env.ALLOW_INSECURE_START !== 'true') {
    log.error('[startup] Refusing to start with insecure production configuration (set ALLOW_INSECURE_START=true to override for testing).');
    process.exit(1);
  }
  await connect(log);
  await migrate(log);
  await ensureFirstAdmin(log);

  const app = createApp();
  const server = app.listen(config.port, () => log.info(`[qelvion] API listening on http://localhost:${config.port} (${config.env})`));

  // Background housekeeping
  const t1 = setInterval(() => expireStale(5).catch((e) => log.error('[jobs] expireStale', e.message)), 60_000);
  const t2 = setInterval(() => purgeExpiredSessions().catch(() => {}), 3600_000);

  const shutdown = (sig) => {
    log.info(`[qelvion] ${sig} received, shutting down`);
    clearInterval(t1); clearInterval(t2);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((e) => { log.error('[startup] fatal', e); process.exit(1); });
