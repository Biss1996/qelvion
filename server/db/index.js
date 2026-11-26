// Database access. Production: PostgreSQL (DigitalOcean Managed PostgreSQL) via DATABASE_URL.
// Local development without DATABASE_URL: an embedded SQLite file (node:sqlite) so the project runs with zero setup.
// All application SQL is written once in portable PostgreSQL-style syntax ($1, $2 … placeholders).
import fs from 'node:fs';
import path from 'node:path';
import { config, ROOT } from '../config.js';

let impl = null;

export async function connect(log = console) {
  if (impl) return impl;
  if (config.databaseUrl) {
    const { default: pg } = await import('pg');
    const ssl = config.databaseSsl === 'require' || config.databaseSsl === 'true'
      ? (config.databaseCaCert ? { ca: config.databaseCaCert, rejectUnauthorized: true } : { rejectUnauthorized: false })
      : undefined;
    // Strip sslmode from the URL so our explicit ssl options take effect.
    const url = config.databaseUrl.replace(/([?&])sslmode=[^&]*&?/, '$1').replace(/[?&]$/, '');
    const pool = new pg.Pool({ connectionString: url, ssl, max: Number(process.env.DATABASE_POOL_MAX || 10), idleTimeoutMillis: 30_000 });
    pool.on('error', (e) => log.error('[db] idle client error', e.message));
    impl = {
      kind: 'postgres',
      async query(sql, params = []) { const r = await pool.query(sql, params); return { rows: r.rows, rowCount: r.rowCount }; },
      async tx(fn) {
        const c = await pool.connect();
        try { await c.query('BEGIN'); const out = await fn({ query: async (s, p = []) => { const r = await c.query(s, p); return { rows: r.rows, rowCount: r.rowCount }; } }); await c.query('COMMIT'); return out; }
        catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
      },
      async exec(sql) { await pool.query(sql); },
      async close() { await pool.end(); },
    };
  } else {
    if (config.isProd) log.warn('[db] DATABASE_URL not set in production — falling back to embedded SQLite. Data will NOT persist on App Platform. Configure Managed PostgreSQL.');
    const { DatabaseSync } = await import('node:sqlite');
    fs.mkdirSync(path.dirname(config.sqlitePath), { recursive: true });
    const db = new DatabaseSync(config.sqlitePath);
    db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;');
    const convert = (sql) => sql.replace(/\$(\d+)/g, '?$1').replace(/::\w+/g, '');
    const toParam = (v) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v instanceof Date ? v.toISOString() : v !== null && typeof v === 'object' ? JSON.stringify(v) : v);
    const run = (sql, params) => {
      const stmt = db.prepare(convert(sql));
      const ps = params.map(toParam);
      if (/^\s*(select|with)\b/i.test(sql) || /\breturning\b/i.test(sql)) { const rows = stmt.all(...ps); return { rows, rowCount: rows.length }; }
      const r = stmt.run(...ps); return { rows: [], rowCount: Number(r.changes) };
    };
    impl = {
      kind: 'sqlite',
      async query(sql, params = []) { return run(sql, params); },
      async tx(fn) {
        db.exec('BEGIN');
        try { const out = await fn({ query: async (s, p = []) => run(s, p) }); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; }
      },
      async exec(sql) { db.exec(sql); },
      async close() { db.close(); },
    };
  }
  log.info?.(`[db] connected (${impl.kind})`);
  return impl;
}

export const db = {
  query: (...a) => impl.query(...a),
  one: async (...a) => (await impl.query(...a)).rows[0] || null,
  many: async (...a) => (await impl.query(...a)).rows,
  tx: (fn) => impl.tx(fn),
  get kind() { return impl?.kind; },
};

/** Parse a JSON column regardless of driver (pg returns objects for jsonb, SQLite returns text). */
export const j = (v) => { if (v == null) return null; if (typeof v === 'object') return v; try { return JSON.parse(v); } catch { return null; } };
export const n = (v) => Number(v || 0);

export async function migrate(log = console) {
  const dir = path.join(ROOT, 'server', 'db', 'migrations', impl.kind === 'postgres' ? 'postgres' : 'sqlite');
  await impl.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
  const done = new Set((await impl.query('SELECT version FROM schema_migrations')).rows.map((r) => r.version));
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  for (const f of files) {
    if (done.has(f)) continue;
    const sql = fs.readFileSync(path.join(dir, f), 'utf8');
    await impl.tx(async (t) => {
      if (impl.kind === 'postgres') await t.query(sql); else await impl.exec(sql);
      await t.query('INSERT INTO schema_migrations (version, applied_at) VALUES ($1, $2)', [f, new Date().toISOString()]);
    });
    log.info?.(`[db] applied migration ${f}`);
  }
}
