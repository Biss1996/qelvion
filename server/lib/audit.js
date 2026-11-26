import { db } from '../db/index.js';
import { uuid, hashIp } from './security.js';

export async function audit(req, action, { entity = null, entityId = null, meta = null, actor = req?.user } = {}) {
  try {
    await db.query(
      'INSERT INTO audit_logs (id, actor_id, actor_email, action, entity, entity_id, meta, ip_hash, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [uuid(), actor?.id || null, actor?.email || null, action, entity, entityId, meta ? JSON.stringify(meta) : null, hashIp(req?.ip), new Date().toISOString()],
    );
  } catch (e) {
    console.error('[audit] failed to write audit log', e.message);
  }
}
