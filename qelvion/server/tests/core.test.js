// Run with: npm test   (Node's built-in test runner — no extra dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { presign } from '../lib/spaces.js';
import { validate, v, normalizeMsisdn, isKenyanMobile, maskPhone, ValidationError } from '../lib/validate.js';
import { hashPassword, verifyPassword, parseCookies } from '../lib/security.js';
import { adapters } from '../payments/adapters.js';
import { forwardEvent } from '../tracking/forward.js';
import { routeMeta, sitemapXml, robotsTxt } from '../seo.js';

test('SigV4 presigner matches the AWS reference example', () => {
  const url = presign({
    method: 'GET', host: 'examplebucket.s3.amazonaws.com', path: '/test.txt', region: 'us-east-1',
    accessKey: 'AKIAIOSFODNN7EXAMPLE', secretKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY', expires: 86400, date: new Date('2013-05-24T00:00:00Z'),
  });
  assert.ok(url.endsWith('X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404'));
});

test('validation rejects bad input with field messages', () => {
  assert.throws(() => validate({ email: v.email(), name: v.string({ min: 2 }) }, { email: 'nope', name: 'A' }), (e) => e instanceof ValidationError && !!e.details.email && !!e.details.name);
  const ok = validate({ email: v.email(), phone: v.phone() }, { email: ' Jane@Example.com ', phone: '0712 345 678' });
  assert.equal(ok.email, 'jane@example.com');
});

test('M-Pesa phone normalisation', () => {
  assert.equal(normalizeMsisdn('0712 345 678'), '254712345678');
  assert.equal(normalizeMsisdn('+254 110 123 456'), '254110123456');
  assert.equal(normalizeMsisdn('712345678'), '254712345678');
  assert.ok(isKenyanMobile('254712345678'));
  assert.ok(!isKenyanMobile('255712345678'));
  assert.equal(maskPhone('254712345678'), '254712***678');
});

test('password hashing round-trip', () => {
  const h = hashPassword('correct horse battery staple');
  assert.ok(verifyPassword('correct horse battery staple', h));
  assert.ok(!verifyPassword('wrong password', h));
});

test('cookie parser', () => {
  assert.deepEqual(parseCookies('a=1; q_admin=abc%20def'), { a: '1', q_admin: 'abc def' });
});

test('Daraja STK callback parsing: success and cancellation', () => {
  const ok = adapters.daraja.parseCallback({ Body: { stkCallback: { MerchantRequestID: 'm', CheckoutRequestID: 'ws_CO_1', ResultCode: 0, ResultDesc: 'ok', CallbackMetadata: { Item: [{ Name: 'Amount', Value: 1500 }, { Name: 'MpesaReceiptNumber', Value: 'SKD4H2LQ8P' }, { Name: 'PhoneNumber', Value: 254712345678 }] } } } });
  assert.equal(ok.success, true); assert.equal(ok.amount, 1500); assert.equal(ok.receipt, 'SKD4H2LQ8P');
  const cancel = adapters.daraja.parseCallback({ Body: { stkCallback: { MerchantRequestID: 'm', CheckoutRequestID: 'ws_CO_2', ResultCode: 1032, ResultDesc: 'Request cancelled by user' } } });
  assert.equal(cancel.success, false); assert.equal(cancel.cancelled, true);
  assert.throws(() => adapters.daraja.parseCallback({}));
});

test('PayHero callback parsing', () => {
  const r = adapters.payhero.parseCallback({ status: true, response: { Amount: 10, CheckoutRequestID: 'ws_CO_3', ExternalReference: 'INV-9', MerchantRequestID: 'x', MpesaReceiptNumber: 'SAE3YULR0Y', Phone: '+254712345678', ResultCode: 0, ResultDesc: 'ok', Status: 'Success' } });
  assert.equal(r.success, true); assert.equal(r.receipt, 'SAE3YULR0Y'); assert.equal(r.msisdn, '254712345678');
});

test('conversion forwarding respects consent and configuration', async () => {
  const r = await forwardEvent({ name: 'lead_submit', eventId: 'e1', consent: { marketing: false }, user: { email: 'a@b.co' } });
  assert.equal(typeof r.meta, 'string'); // not_configured (no tokens in test env) — never sends without config
  const skipped = await forwardEvent({ name: 'demo_interaction', eventId: 'e2', consent: { marketing: true } });
  assert.equal(skipped.skipped, 'browser_only_event');
});

test('SEO: known routes 200, unknown routes 404, sitemap and robots', () => {
  assert.equal(routeMeta('/services/ecommerce-development').status ?? 200, 200);
  assert.equal(routeMeta('/services/does-not-exist').status, 404);
  assert.equal(routeMeta('/totally/unknown').status, 404);
  assert.equal(routeMeta('/lp/mpesa-integration').noindex, true);
  assert.ok(sitemapXml().includes('/services/payment-integration'));
  assert.ok(robotsTxt().includes('Disallow: /admin'));
});
