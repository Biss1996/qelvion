# M-Pesa & payment integrations

## How it works

```
Browser/admin ─▶ POST (server) ─▶ adapter.initiate()  ─▶ provider (Daraja/PayHero/HashPay)
                                   status = pending          │  STK prompt on customer's phone
                                                             ▼
             /api/payments/callback/<provider>/<secret>  ◀─ callback
                 1. secret path segment must match PAYMENT_CALLBACK_SECRET
                 2. parse with the provider adapter
                 3. find the PENDING transaction by CheckoutRequestID (unknown → ignored)
                 4. success? check amount matches and a receipt exists
                 5. cross-check with the provider's status query where supported
                 6. update once (idempotent: duplicate/replayed callbacks never change a final state)
```

The STK Push **initiation response is never treated as payment**. Stale pending payments become `timeout` after 5 minutes. Every transaction keeps its raw callback for reconciliation.

All provider-specific code lives in `server/payments/adapters.js`. Each adapter implements `initiate`, `parseCallback` and `query`. To add another provider (e.g. a card gateway or another aggregator), add an adapter with the same three functions.

## Providers

### Simulated (default)
`PAYMENT_PROVIDER=simulated`. No money moves. Used by all demos. Phone numbers ending in `000` simulate a cancelled prompt, `111` insufficient funds.

### Simulated card gateway (demos)
`simulated_card` powers the international card checkout in the demos (`POST /api/payments/card`). The browser sends only a test **scenario** — never card numbers — then the gateway confirms by webhook, exactly like Paystack/Stripe-style gateways. Amounts for non-KES currencies are stored in minor units (cents). Test cards: `4242 4242 4242 4242` succeeds, `4000 0027 6000 3184` requires 3-D Secure, `4000 0000 0000 0002` is declined, `4000 0000 0000 9995` has insufficient funds.

To take real international card payments, add an adapter for your gateway (Paystack, Pesapal, Flutterwave or Stripe where available) with the same `initiate` / `parseCallback` / `query` functions, verifying the gateway's webhook signature in `parseCallback`.

### Safaricom Daraja (M-Pesa Express)
1. Create an app at <https://developer.safaricom.co.ke> and test with the sandbox shortcode `174379` and its sandbox passkey.
2. Set `PAYMENT_PROVIDER=daraja`, `DARAJA_ENV=sandbox`, `DARAJA_CONSUMER_KEY`, `DARAJA_CONSUMER_SECRET`, `DARAJA_SHORTCODE`, `DARAJA_PASSKEY`, `PAYMENT_CALLBACK_SECRET`, and `PUBLIC_API_URL` to a public HTTPS URL (staging, or a tunnel such as ngrok when testing locally).
3. Paybill: `DARAJA_TRANSACTION_TYPE=CustomerPayBillOnline`. Till: `CustomerBuyGoodsOnline` with the store number as `DARAJA_SHORTCODE` and the Till as `DARAJA_PARTY_B`.
4. Test success, cancellation (dismiss the prompt), wrong PIN, timeout and a duplicate callback.
5. Apply for go-live on the Daraja portal, then switch `DARAJA_ENV=production` with production credentials.

### PayHero
Set `PAYMENT_PROVIDER=payhero`, `PAYHERO_BASIC_AUTH` (the Basic auth token from your PayHero dashboard) and `PAYHERO_CHANNEL_ID`. Requests go to `POST /api/v2/payments`; confirmation uses `GET /api/v2/transaction-status`.

### HashPay
Set `PAYMENT_PROVIDER=hashpay`, `HASHPAY_BASE_URL`, `HASHPAY_API_KEY`, `HASHPAY_ACCOUNT_ID`. **Confirm the endpoint path and request/callback field names against your HashPay account documentation** and adjust the `hashpay` adapter if they differ — it's isolated to one object.

## Requesting payments from clients

**Admin → Payments → Request an M-Pesa payment** sends an STK Push for a project deposit or invoice using the configured provider. Results appear in the table as callbacks arrive. To collect payments from your own products, call `initiatePayment()` from server code — never accept the amount from an unauthenticated browser.

## Do not claim "live" until…

- credentials are configured for the production environment,
- a real low-value payment has completed end-to-end and shows `paid` with a receipt, and
- a cancelled payment shows `cancelled`.
