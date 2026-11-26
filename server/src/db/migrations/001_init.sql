-- ipa_membership : initial schema. Never edit after it is applied; add 002_*.sql.
BEGIN;

CREATE TYPE user_role AS ENUM ('ADMIN','SECRETARY','CHAIRMAN');
CREATE TYPE application_status AS ENUM
  ('SUBMITTED','UNDER_REVIEW','SECRETARY_APPROVED','APPROVED','REJECTED','CANCELLED');
CREATE TYPE payment_status AS ENUM
  ('PENDING_VERIFICATION','VERIFIED','FAILED','REFUND_DUE','REFUNDED');
CREATE TYPE file_kind AS ENUM ('PHOTO','SIGNATURE','PAYMENT_RECEIPT');

CREATE TABLE staff_users (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         TEXT NOT NULL,
  full_name     TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          user_role NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  failed_logins INT NOT NULL DEFAULT 0,
  locked_until  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX staff_users_email_uq ON staff_users (lower(email));

CREATE SEQUENCE application_sr_seq;

CREATE TABLE applications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sr_no           TEXT NOT NULL UNIQUE DEFAULT
    ('IPA-' || to_char(now() AT TIME ZONE 'Asia/Kolkata','YYYY') || '-' ||
     lpad(nextval('application_sr_seq')::text, 6, '0')),
  idempotency_key UUID NOT NULL UNIQUE,
  request_hash    TEXT NOT NULL,
  status          application_status NOT NULL DEFAULT 'SUBMITTED',
  version         INT NOT NULL DEFAULT 1,

  -- page 1
  full_name       TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  date_of_birth   DATE NOT NULL,
  sex             TEXT NOT NULL CHECK (sex IN ('MALE','FEMALE','OTHER')),
  pan_ciphertext  BYTEA,
  pan_iv          BYTEA,
  pan_tag         BYTEA,
  pan_last4       CHAR(4),
  pan_hash        TEXT,
  contact_no      TEXT NOT NULL CHECK (contact_no ~ '^\+[1-9][0-9]{7,14}$'),
  email           TEXT NOT NULL CHECK (char_length(email) <= 254),
  address         TEXT NOT NULL CHECK (char_length(address) <= 500),
  country         TEXT NOT NULL,
  profession      TEXT NOT NULL,
  native_place    TEXT CHECK (char_length(native_place) <= 500),

  -- page 2
  office_address_contact    TEXT CHECK (char_length(office_address_contact) <= 500),
  educational_qualification TEXT,
  ssc_board           TEXT,
  ssc_percent         NUMERIC(5,2) CHECK (ssc_percent BETWEEN 0 AND 100),
  ssc_year            SMALLINT CHECK (ssc_year BETWEEN 1940 AND 2100),
  hsc_board           TEXT,
  hsc_percent         NUMERIC(5,2) CHECK (hsc_percent BETWEEN 0 AND 100),
  hsc_year            SMALLINT CHECK (hsc_year BETWEEN 1940 AND 2100),
  grad_university     TEXT,
  grad_percent        NUMERIC(5,2) CHECK (grad_percent BETWEEN 0 AND 100),
  grad_degree         TEXT,
  grad_year           SMALLINT CHECK (grad_year BETWEEN 1940 AND 2100),
  college_name        TEXT,
  hobbies             TEXT,
  extracurricular     TEXT,
  awards_certificates TEXT,
  join_reason         TEXT NOT NULL CHECK (char_length(join_reason) <= 1000),
  references_text     TEXT CHECK (char_length(references_text) <= 500),

  -- page 3 + consents
  declaration_name   TEXT NOT NULL,
  place              TEXT NOT NULL,
  declared_on        DATE NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Kolkata')::date),
  age_confirmed      BOOLEAN NOT NULL CHECK (age_confirmed),
  no_criminal_background_declared BOOLEAN NOT NULL CHECK (no_criminal_background_declared),
  terms_accepted     BOOLEAN NOT NULL CHECK (terms_accepted),
  terms_version      TEXT NOT NULL,
  privacy_consented  BOOLEAN NOT NULL CHECK (privacy_consented),
  privacy_version    TEXT NOT NULL,
  consented_at       TIMESTAMPTZ NOT NULL DEFAULT now(),

  rejection_reason TEXT,
  rejected_at      TIMESTAMPTZ,
  approved_at      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT pan_all_or_none CHECK (num_nulls(pan_ciphertext,pan_iv,pan_tag,pan_last4,pan_hash) IN (0,5))
);
CREATE INDEX applications_status_idx ON applications (status, created_at DESC);
CREATE INDEX applications_email_idx  ON applications (lower(email));
-- one live application per PAN
CREATE UNIQUE INDEX applications_live_pan_uq ON applications (pan_hash)
  WHERE pan_hash IS NOT NULL AND status NOT IN ('REJECTED','CANCELLED');

CREATE TABLE application_files (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  kind           file_kind NOT NULL,
  object_key     TEXT NOT NULL UNIQUE,
  mime_type      TEXT NOT NULL CHECK (mime_type IN ('image/jpeg','image/png')),
  size_bytes     INT NOT NULL CHECK (size_bytes > 0),
  sha256         TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (application_id, kind)
);

CREATE TABLE payments (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id UUID NOT NULL UNIQUE REFERENCES applications(id) ON DELETE RESTRICT,
  currency       CHAR(3) NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  amount_paise   INT NOT NULL CHECK (amount_paise > 0),
  method         TEXT NOT NULL CHECK (method IN ('UPI','BANK_TRANSFER','CASH')),
  reference_no   TEXT,
  status         payment_status NOT NULL DEFAULT 'PENDING_VERIFICATION',
  verified_by    BIGINT REFERENCES staff_users(id),
  verified_at    TIMESTAMPTZ,
  refund_due_on  DATE,
  refunded_at    TIMESTAMPTZ,
  refund_reference TEXT,
  CONSTRAINT ref_required CHECK (method = 'CASH' OR reference_no IS NOT NULL)
);
CREATE UNIQUE INDEX payments_reference_uq ON payments (method, upper(reference_no))
  WHERE reference_no IS NOT NULL;

-- replaces the paper "Signature of Chairman / Secretary" lines
CREATE TABLE audit_log (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id UUID REFERENCES applications(id) ON DELETE RESTRICT,
  actor_id       BIGINT REFERENCES staff_users(id),
  action         TEXT NOT NULL,
  from_status    application_status,
  to_status      application_status,
  note           TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_app_idx ON audit_log (application_id, created_at);

CREATE FUNCTION audit_log_is_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'audit_log is append-only'; END $$;
CREATE TRIGGER audit_log_no_change BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION audit_log_is_append_only();

-- table shape required by connect-pg-simple
CREATE TABLE user_sessions (
  sid    VARCHAR PRIMARY KEY,
  sess   JSON NOT NULL,
  expire TIMESTAMP(6) NOT NULL
);
CREATE INDEX user_sessions_expire_idx ON user_sessions (expire);

COMMIT;
