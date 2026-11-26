// Payment orchestration: create → (provider) → callback → verify → final state. Idempotent and auditable.
import { db } from '../db/index.js';
import { config } from '../config.js';
import { uuid } from '../lib/security.js';
import { normalizeMsisdn, maskPhone } from '../lib/validate.js';
import { getAdapter } from './adapters.js';

const FINAL = new Set(['paid', 'failed', 'cancelled', 'timeout']);

export function callbackUrl(provider) {
  const secret = config.payments.callbackSecret || 'dev-callback-secret';
  const base = provider.startsWith('simulated') ? `http://127.0.0.1:${config.port}` : config.publicApiUrl;
  return `${base}/api/payments/callback/${provider}/${secret}`;
}

export async function initiatePayment({ context, provider, amount, phone = '', reference, description, currency = 'KES', scenario, leadId = null, createdBy = null }) {
  // amount: whole shillings for KES; minor units (cents) for other currencies such as USD.
  const msisdn = phone ? normalizeMsisdn(phone) : '';
  const adapter = getAdapter(provider);
  const id = uuid();
  const now = new Date().toISOString();
  await db.query(
    `INSERT INTO payments (id, provider, context, reference, description, amount, currency, phone, phone_masked, status, lead_id, created_by, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$12,$7,$8,'pending',$9,$10,$11,$11)`,
    [id, adapter.name, context, reference, description || null, Math.round(amount), context === 'demo' ? null : msisdn || null, maskPhone(msisdn) || null, leadId, createdBy, now, currency],
  );
  try {
    const r = await adapter.initiate({ amount, msisdn, reference, description, currency, scenario, callbackUrl: callbackUrl(adapter.name) });
    await db.query('UPDATE payments SET checkout_request_id = $1, merchant_request_id = $2, updated_at = $3 WHERE id = $4', [r.checkoutRequestId, r.merchantRequestId || null, new Date().toISOString(), id]);
    return { id, status: 'pending', checkout_request_id: r.checkoutRequestId, phone_masked: maskPhone(msisdn) };
  } catch (e) {
    await db.query("UPDATE payments SET status = 'failed', result_desc = $1, updated_at = $2 WHERE id = $3", [e.message.slice(0, 300), new Date().toISOString(), id]);
    throw Object.assign(new Error('Could not start the payment. Please try again.'), { status: 502, cause: e });
  }
}

/** Handle a provider callback. Returns a short status string (for logging); never throws on business errors. */
export async function handleCallback(providerName, body) {
  const adapter = getAdapter(providerName);
  const cb = adapter.parseCallback(body);
  const tx = await db.one('SELECT * FROM payments WHERE checkout_request_id = $1', [cb.checkoutRequestId]);
  if (!tx) return 'unknown_transaction';
  if (tx.provider !== adapter.name) return 'provider_mismatch';
  if (FINAL.has(tx.status)) return 'duplicate_ignored'; // idempotent: replays never change a final state

  let status; let desc = cb.resultDesc;
  if (cb.success) {
    // Verify before trusting: amount must match, receipt must exist, and (where supported) an independent status query agrees.
    if (cb.amount != null && Math.round(cb.amount) !== Number(tx.amount)) { status = 'failed'; desc = `Amount mismatch (expected ${tx.amount}, got ${cb.amount}) — flagged for review`; }
    else if (!cb.receipt) { status = 'failed'; desc = 'Missing receipt number — flagged for review'; }
    else {
      let confirmed = true;
      try { const q = await adapter.query(tx); if (q && q.pending === undefined && q.success === false) { confirmed = false; desc = `Status query disagreed: ${q.resultDesc}`; } } catch { /* query outage: rely on validated callback */ }
      status = confirmed ? 'paid' : 'failed';
    }
  } else status = cb.cancelled ? 'cancelled' : 'failed';

  const now = new Date().toISOString();
  const r = await db.query(
    `UPDATE payments SET status = $1, receipt = $2, result_code = $3, result_desc = $4, paid_amount = $5, raw_callback = $6, verified_at = $7, updated_at = $7
     WHERE id = $8 AND status = 'pending'`,
    [status, status === 'paid' ? cb.receipt : null, cb.resultCode, desc, cb.amount, JSON.stringify(cb.raw), now, tx.id],
  );
  return r.rowCount ? status : 'race_ignored';
}

/** Mark stale pending payments as timed out (called periodically). */
export async function expireStale(minutes = 5) {
  const cutoff = new Date(Date.now() - minutes * 60_000).toISOString();
  await db.query("UPDATE payments SET status = 'timeout', result_desc = 'No callback received in time', updated_at = $1 WHERE status = 'pending' AND created_at < $2", [new Date().toISOString(), cutoff]);
}

export function publicView(p) {
  return { id: p.id, status: p.status, amount: Number(p.amount), currency: p.currency, reference: p.reference, receipt: p.receipt, result_desc: p.result_desc, phone_masked: p.phone_masked, provider: p.provider, context: p.context, created_at: p.created_at };
}
