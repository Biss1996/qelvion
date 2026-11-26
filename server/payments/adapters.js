// Payment provider adapters — one interface, many providers.
//
//   initiate({ amount, msisdn, reference, description, callbackUrl }) → { checkoutRequestId, merchantRequestId, raw }
//   parseCallback(body)  → { checkoutRequestId, success, cancelled, resultCode, resultDesc, amount, receipt, msisdn, raw }
//   query(tx)            → { success, pending, resultCode, resultDesc }   (independent confirmation, optional)
//
// SECURITY: credentials come from server-side environment variables only. Never expose them to the browser.
// An STK Push initiation response is NOT proof of payment — only a verified callback (and query) is.
import { config } from '../config.js';
import { randomToken } from '../lib/security.js';

const ts = () => {
  // Daraja timestamp in Kenya time: YYYYMMDDHHmmss
  const d = new Date(Date.now() + 3 * 3600_000);
  return d.toISOString().replace(/[-:T]/g, '').slice(0, 14);
};

// ------------------------------------------------------------------ Simulated (demos + local dev)
const simulated = {
  name: 'simulated',
  async initiate({ amount, msisdn, reference, callbackUrl }) {
    const checkoutRequestId = `ws_CO_SIM_${Date.now()}_${randomToken(6)}`;
    const merchantRequestId = `SIM-${randomToken(5)}`;
    // Behave like a real provider: acknowledge now, call back later via HTTP.
    const outcome = msisdn.endsWith('000') ? { code: 1032, desc: 'Request cancelled by user' }
      : msisdn.endsWith('111') ? { code: 1, desc: 'The balance is insufficient for the transaction' }
        : { code: 0, desc: 'The service request is processed successfully.' };
    setTimeout(() => {
      const receipt = 'S' + randomToken(9).toUpperCase().replace(/[^A-Z0-9]/g, 'X').slice(0, 9);
      const body = {
        Body: {
          stkCallback: {
            MerchantRequestID: merchantRequestId, CheckoutRequestID: checkoutRequestId, ResultCode: outcome.code, ResultDesc: outcome.desc,
            ...(outcome.code === 0 ? { CallbackMetadata: { Item: [{ Name: 'Amount', Value: amount }, { Name: 'MpesaReceiptNumber', Value: receipt }, { Name: 'TransactionDate', Value: Number(ts()) }, { Name: 'PhoneNumber', Value: Number(msisdn) }] } } : {}),
          },
        },
      };
      fetch(callbackUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
        .catch((e) => console.error('[payments:simulated] callback delivery failed', e.message));
    }, 3500 + Math.random() * 1500);
    return { checkoutRequestId, merchantRequestId, raw: { ResponseCode: '0', CustomerMessage: 'Success. Request accepted for processing', reference } };
  },
  parseCallback: (body) => parseDarajaCallback(body),
  async query() { return { pending: true }; }, // the simulated callback is authoritative
};

// ------------------------------------------------------------------ Simulated card gateway (demos)
// Behaves like Stripe/Paystack-style gateways: card details are tokenised in the browser and never reach our
// server; the gateway confirms the outcome later via a signed webhook. Amounts are in minor units (cents).
const simulatedCard = {
  name: 'simulated_card',
  async initiate({ amount, currency, reference, callbackUrl, scenario = 'success' }) {
    const id = `pi_sim_${Date.now()}_${randomToken(6)}`;
    setTimeout(() => {
      const ok = scenario === 'success';
      const body = {
        type: ok ? 'payment_intent.succeeded' : 'payment_intent.payment_failed',
        data: {
          id, amount, currency, reference,
          charge: ok ? `ch_${randomToken(10)}` : null,
          failure_message: ok ? null : scenario === 'insufficient' ? 'Your card has insufficient funds.' : 'Your card was declined.',
        },
      };
      fetch(callbackUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
        .catch((e) => console.error('[payments:simulated_card] webhook delivery failed', e.message));
    }, 1200 + Math.random() * 800);
    return { checkoutRequestId: id, merchantRequestId: reference, raw: { id, status: 'requires_confirmation' } };
  },
  parseCallback(body) {
    const d = body?.data;
    if (!d?.id || !/^payment_intent\./.test(body.type || '')) throw new Error('Malformed card webhook');
    const ok = body.type === 'payment_intent.succeeded';
    return { checkoutRequestId: d.id, success: ok, cancelled: false, resultCode: ok ? '0' : 'card_declined', resultDesc: ok ? 'Card payment succeeded' : d.failure_message, amount: d.amount ?? null, receipt: d.charge || null, msisdn: null, raw: body };
  },
  async query() { return { pending: true }; },
};

// ------------------------------------------------------------------ Safaricom Daraja (M-Pesa Express / STK Push)
let darajaToken = { value: '', exp: 0 };
const darajaBase = () => (config.payments.daraja.env === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke');

async function darajaAuth() {
  if (darajaToken.value && Date.now() < darajaToken.exp) return darajaToken.value;
  const { consumerKey, consumerSecret } = config.payments.daraja;
  const r = await fetch(`${darajaBase()}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { authorization: 'Basic ' + Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64') },
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`Daraja auth failed (HTTP ${r.status})`);
  const j = await r.json();
  darajaToken = { value: j.access_token, exp: Date.now() + (Number(j.expires_in || 3599) - 60) * 1000 };
  return darajaToken.value;
}

function parseDarajaCallback(body) {
  const cb = body?.Body?.stkCallback;
  if (!cb?.CheckoutRequestID) throw new Error('Malformed STK callback');
  const items = Object.fromEntries((cb.CallbackMetadata?.Item || []).map((i) => [i.Name, i.Value]));
  const code = Number(cb.ResultCode);
  return {
    checkoutRequestId: cb.CheckoutRequestID, merchantRequestId: cb.MerchantRequestID,
    success: code === 0, cancelled: code === 1032, resultCode: String(code), resultDesc: cb.ResultDesc,
    amount: items.Amount != null ? Number(items.Amount) : null, receipt: items.MpesaReceiptNumber || null,
    msisdn: items.PhoneNumber ? String(items.PhoneNumber) : null, raw: body,
  };
}

const daraja = {
  name: 'daraja',
  configured: () => { const d = config.payments.daraja; return !!(d.consumerKey && d.consumerSecret && d.shortcode && d.passkey); },
  async initiate({ amount, msisdn, reference, description, callbackUrl }) {
    const d = config.payments.daraja;
    const timestamp = ts();
    const password = Buffer.from(`${d.shortcode}${d.passkey}${timestamp}`).toString('base64');
    const r = await fetch(`${darajaBase()}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: { authorization: `Bearer ${await darajaAuth()}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        BusinessShortCode: d.shortcode, Password: password, Timestamp: timestamp, TransactionType: d.transactionType,
        Amount: Math.round(amount), PartyA: msisdn, PartyB: d.partyB || d.shortcode, PhoneNumber: msisdn,
        CallBackURL: callbackUrl, AccountReference: reference.slice(0, 12), TransactionDesc: (description || reference).slice(0, 13),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ResponseCode !== '0') throw new Error(j.errorMessage || j.ResponseDescription || `STK Push rejected (HTTP ${r.status})`);
    return { checkoutRequestId: j.CheckoutRequestID, merchantRequestId: j.MerchantRequestID, raw: j };
  },
  parseCallback: parseDarajaCallback,
  async query(tx) {
    const d = config.payments.daraja;
    const timestamp = ts();
    const r = await fetch(`${darajaBase()}/mpesa/stkpushquery/v1/query`, {
      method: 'POST',
      headers: { authorization: `Bearer ${await darajaAuth()}`, 'content-type': 'application/json' },
      body: JSON.stringify({ BusinessShortCode: d.shortcode, Password: Buffer.from(`${d.shortcode}${d.passkey}${timestamp}`).toString('base64'), Timestamp: timestamp, CheckoutRequestID: tx.checkout_request_id }),
      signal: AbortSignal.timeout(15_000),
    });
    const j = await r.json().catch(() => ({}));
    if (j.errorCode === '500.001.1001') return { pending: true, resultDesc: j.errorMessage }; // still being processed
    if (j.ResultCode === undefined) return { pending: true, resultDesc: j.errorMessage || 'Unknown' };
    return { success: String(j.ResultCode) === '0', resultCode: String(j.ResultCode), resultDesc: j.ResultDesc };
  },
};

// ------------------------------------------------------------------ PayHero (aggregator)
// Docs: https://docs.payhero.co.ke — POST /api/v2/payments (Basic auth), callback to callback_url.
const payhero = {
  name: 'payhero',
  configured: () => !!(config.payments.payhero.basicAuth && config.payments.payhero.channelId),
  async initiate({ amount, msisdn, reference, callbackUrl }) {
    const p = config.payments.payhero;
    const r = await fetch(`${p.baseUrl}/payments`, {
      method: 'POST',
      headers: { authorization: p.basicAuth.startsWith('Basic ') ? p.basicAuth : `Basic ${p.basicAuth}`, 'content-type': 'application/json' },
      body: JSON.stringify({ amount: Math.round(amount), phone_number: msisdn, channel_id: Number(p.channelId), provider: 'm-pesa', external_reference: reference, callback_url: callbackUrl }),
      signal: AbortSignal.timeout(15_000),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.success === false) throw new Error(j.error_message || j.message || `PayHero rejected (HTTP ${r.status})`);
    return { checkoutRequestId: j.CheckoutRequestID, merchantRequestId: j.reference, raw: j };
  },
  parseCallback(body) {
    const x = body?.response || body;
    if (!x?.CheckoutRequestID) throw new Error('Malformed PayHero callback');
    const code = Number(x.ResultCode);
    return {
      checkoutRequestId: x.CheckoutRequestID, merchantRequestId: x.MerchantRequestID,
      success: code === 0 && /success/i.test(String(x.Status || 'Success')), cancelled: code === 1032,
      resultCode: String(x.ResultCode), resultDesc: x.ResultDesc, amount: x.Amount != null ? Number(x.Amount) : null,
      receipt: x.MpesaReceiptNumber || null, msisdn: x.Phone ? String(x.Phone).replace(/[^\d]/g, '') : null, raw: body,
    };
  },
  async query(tx) {
    const p = config.payments.payhero;
    if (!tx.merchant_request_id) return { pending: true };
    const r = await fetch(`${p.baseUrl}/transaction-status?reference=${encodeURIComponent(tx.merchant_request_id)}`, {
      headers: { authorization: p.basicAuth.startsWith('Basic ') ? p.basicAuth : `Basic ${p.basicAuth}` }, signal: AbortSignal.timeout(10_000),
    });
    const j = await r.json().catch(() => ({}));
    const s = String(j.status || '').toUpperCase();
    if (s === 'SUCCESS') return { success: true, resultCode: '0', resultDesc: 'Confirmed by status query' };
    if (s === 'FAILED') return { success: false, resultCode: 'FAILED', resultDesc: j.result_desc || 'Failed' };
    return { pending: true };
  },
};

// ------------------------------------------------------------------ HashPay (aggregator)
// HashPay's request/callback field names should be confirmed against your HashPay account documentation.
// All provider-specific mapping is isolated here, so adjusting it never touches checkout or reconciliation code.
const hashpay = {
  name: 'hashpay',
  configured: () => !!(config.payments.hashpay.baseUrl && config.payments.hashpay.apiKey && config.payments.hashpay.accountId),
  async initiate({ amount, msisdn, reference, callbackUrl }) {
    const h = config.payments.hashpay;
    const r = await fetch(`${h.baseUrl.replace(/\/$/, '')}/initiatestk`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ api_key: h.apiKey, account_id: h.accountId, amount: String(Math.round(amount)), msisdn, reference, callback_url: callbackUrl }),
      signal: AbortSignal.timeout(15_000),
    });
    const j = await r.json().catch(() => ({}));
    const id = j.checkout_id || j.CheckoutRequestID || j.checkoutRequestId;
    if (!r.ok || !id) throw new Error(j.message || j.ResponseDescription || `HashPay rejected (HTTP ${r.status})`);
    return { checkoutRequestId: id, merchantRequestId: j.MerchantRequestID || null, raw: j };
  },
  parseCallback(body) {
    if (body?.Body?.stkCallback) return parseDarajaCallback(body); // Daraja-shaped forwarding
    const x = body?.data || body;
    const id = x.CheckoutRequestID || x.checkout_id || x.checkoutRequestId;
    if (!id) throw new Error('Malformed HashPay callback');
    const code = Number(x.ResultCode ?? x.result_code ?? (/success/i.test(x.status) ? 0 : 1));
    return {
      checkoutRequestId: id, merchantRequestId: x.MerchantRequestID, success: code === 0, cancelled: code === 1032,
      resultCode: String(code), resultDesc: x.ResultDesc || x.result_desc || x.status, amount: x.Amount ?? x.amount ?? null,
      receipt: x.MpesaReceiptNumber || x.mpesa_receipt || x.TransactionReceipt || null, msisdn: String(x.PhoneNumber || x.msisdn || '').replace(/[^\d]/g, '') || null, raw: body,
    };
  },
  async query() { return { pending: true }; },
};

export const adapters = { simulated, simulated_card: simulatedCard, daraja, payhero, hashpay };

export function getAdapter(name) {
  const a = adapters[name];
  if (!a) throw new Error(`Unknown payment provider "${name}"`);
  if (a.configured && !a.configured()) throw new Error(`Payment provider "${name}" is not configured. Set its environment variables.`);
  return a;
}
