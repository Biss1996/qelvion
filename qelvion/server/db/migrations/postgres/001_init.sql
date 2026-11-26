-- Qelvion Technologies — initial schema (PostgreSQL / DigitalOcean Managed PostgreSQL)

CREATE TABLE IF NOT EXISTS admin_users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'admin', 'viewer')),
  active        SMALLINT NOT NULL DEFAULT 1,
  created_at    TIMESTAMPTZ NOT NULL,
  last_login_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS sessions (
  id          TEXT PRIMARY KEY,               -- sha256 of the session token (raw token only lives in the cookie)
  user_id     TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  csrf_token  TEXT NOT NULL,
  ip_hash     TEXT,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_idx ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS leads (
  id              TEXT PRIMARY KEY,
  reference       TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  email           TEXT NOT NULL,
  phone           TEXT NOT NULL,
  country         TEXT NOT NULL,
  service         TEXT NOT NULL,
  description     TEXT NOT NULL,
  budget          TEXT,
  contact_method  TEXT,
  intent          TEXT NOT NULL DEFAULT 'consultation',
  demo            TEXT,
  status          TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'consultation_booked', 'proposal_sent', 'won', 'lost', 'spam')),
  source_page     TEXT,
  form            TEXT,
  attachment_key  TEXT,
  utm_source      TEXT,
  utm_medium      TEXT,
  utm_campaign    TEXT,
  utm_content     TEXT,
  utm_term        TEXT,
  first_source    TEXT,
  first_medium    TEXT,
  first_campaign  TEXT,
  first_touch     JSONB,
  last_touch      JSONB,
  click_ids       JSONB,
  consent         JSONB,
  event_id        TEXT,
  ip_hash         TEXT,
  user_agent      TEXT,
  idempotency_key TEXT UNIQUE,
  is_spam         SMALLINT NOT NULL DEFAULT 0,
  follow_up_at    TIMESTAMPTZ,
  assigned_to     TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL,
  updated_at      TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS leads_created_idx ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS leads_status_idx ON leads(status);
CREATE INDEX IF NOT EXISTS leads_service_idx ON leads(service);
CREATE INDEX IF NOT EXISTS leads_source_idx ON leads(utm_source, utm_medium, utm_campaign);
CREATE INDEX IF NOT EXISTS leads_email_idx ON leads(email, created_at);
CREATE INDEX IF NOT EXISTS leads_follow_up_idx ON leads(follow_up_at) WHERE follow_up_at IS NOT NULL;

CREATE TABLE IF NOT EXISTS lead_notes (
  id         TEXT PRIMARY KEY,
  lead_id    TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  author_id  TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  author     TEXT,
  body       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS lead_notes_lead_idx ON lead_notes(lead_id, created_at);

CREATE TABLE IF NOT EXISTS events (
  id          TEXT PRIMARY KEY,
  event_id    TEXT NOT NULL,
  name        TEXT NOT NULL,
  source      TEXT NOT NULL,                  -- browser | server
  page_path   TEXT,
  params      JSONB,
  attribution JSONB,
  consent     JSONB,
  forwarded   JSONB,                          -- per-platform delivery result (meta / tiktok / ga4)
  lead_id     TEXT REFERENCES leads(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS events_created_idx ON events(created_at DESC);
CREATE INDEX IF NOT EXISTS events_name_idx ON events(name, created_at DESC);
CREATE INDEX IF NOT EXISTS events_event_id_idx ON events(event_id);

CREATE TABLE IF NOT EXISTS payments (
  id                  TEXT PRIMARY KEY,
  provider            TEXT NOT NULL,
  context             TEXT NOT NULL CHECK (context IN ('demo', 'live')),
  reference           TEXT NOT NULL,
  description         TEXT,
  amount              INTEGER NOT NULL CHECK (amount > 0),
  currency            TEXT NOT NULL DEFAULT 'KES',
  phone               TEXT,
  phone_masked        TEXT,
  status              TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'failed', 'cancelled', 'timeout')),
  checkout_request_id TEXT UNIQUE,
  merchant_request_id TEXT,
  receipt             TEXT,
  result_code         TEXT,
  result_desc         TEXT,
  paid_amount         INTEGER,
  raw_callback        JSONB,
  lead_id             TEXT REFERENCES leads(id) ON DELETE SET NULL,
  created_by          TEXT,
  created_at          TIMESTAMPTZ NOT NULL,
  updated_at          TIMESTAMPTZ NOT NULL,
  verified_at         TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS payments_created_idx ON payments(created_at DESC);
CREATE INDEX IF NOT EXISTS payments_reference_idx ON payments(reference);
CREATE UNIQUE INDEX IF NOT EXISTS payments_receipt_uidx ON payments(receipt) WHERE receipt IS NOT NULL;

CREATE TABLE IF NOT EXISTS audit_logs (
  id          TEXT PRIMARY KEY,
  actor_id    TEXT,
  actor_email TEXT,
  action      TEXT NOT NULL,
  entity      TEXT,
  entity_id   TEXT,
  meta        JSONB,
  ip_hash     TEXT,
  created_at  TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS audit_created_idx ON audit_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS notifications (
  id         TEXT PRIMARY KEY,
  channel    TEXT NOT NULL,
  recipient  TEXT,
  subject    TEXT,
  body       TEXT,
  status     TEXT NOT NULL,
  error      TEXT,
  lead_id    TEXT REFERENCES leads(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL
);
