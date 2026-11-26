// Admin notifications for new enquiries. Channels (any combination):
//   • ADMIN_WEBHOOK_URL — Slack / Discord / Google Chat compatible incoming webhook
//   • RESEND_API_KEY    — transactional email via Resend's HTTP API (swap for Postmark/SendGrid in one function)
// Every attempt is recorded in the notifications table, so nothing is lost if a channel is down.
import { db } from '../db/index.js';
import { config } from '../config.js';
import { uuid } from './security.js';
import { serviceBySlug } from '../../src/content/services.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function record(channel, recipient, subject, body, status, error, leadId) {
  await db.query('INSERT INTO notifications (id, channel, recipient, subject, body, status, error, lead_id, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
    [uuid(), channel, recipient, subject, body, status, error, leadId, new Date().toISOString()]).catch(() => {});
}

async function post(url, body, headers = {}) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`);
}

export async function notifyNewLead(lead) {
  const svc = serviceBySlug[lead.service]?.name || lead.service;
  const subject = `New enquiry ${lead.reference}: ${svc} — ${lead.name} (${lead.country})`;
  const adminUrl = `${config.siteUrl}/admin/leads/${lead.id}`;
  const text = [
    `New enquiry ${lead.reference}`,
    `Name: ${lead.name}`, `Email: ${lead.email}`, `Phone: ${lead.phone}`, `Country: ${lead.country}`,
    `Service: ${svc}`, `Budget: ${lead.budget || '—'}`, `Prefers: ${lead.contact_method || '—'}`,
    `Source: ${lead.utm_source || '(direct)'} / ${lead.utm_medium || '(none)'} ${lead.utm_campaign ? `/ ${lead.utm_campaign}` : ''}`,
    '', lead.description, '', adminUrl,
  ].join('\n');

  let delivered = false;
  if (config.notify.webhookUrl) {
    try { await post(config.notify.webhookUrl, { text, content: text }); await record('webhook', 'webhook', subject, text, 'sent', null, lead.id); delivered = true; }
    catch (e) { await record('webhook', 'webhook', subject, text, 'failed', e.message, lead.id); }
  }
  if (config.notify.resendKey && config.notify.adminEmail) {
    const html = `<h2 style="font-family:Arial">${esc(subject)}</h2><pre style="font-family:Arial;white-space:pre-wrap">${esc(text)}</pre><p><a href="${esc(adminUrl)}">Open in admin dashboard</a></p>`;
    try {
      await post('https://api.resend.com/emails', { from: config.notify.fromEmail, to: [config.notify.adminEmail], subject, html, reply_to: lead.email }, { authorization: `Bearer ${config.notify.resendKey}` });
      await record('email', config.notify.adminEmail, subject, text, 'sent', null, lead.id); delivered = true;
    } catch (e) { await record('email', config.notify.adminEmail, subject, text, 'failed', e.message, lead.id); }
  }
  if (!delivered) {
    await record('log', 'console', subject, text, 'logged', null, lead.id);
    console.info(`[notify] ${subject} — configure ADMIN_WEBHOOK_URL or RESEND_API_KEY to receive alerts.`);
  }
}
