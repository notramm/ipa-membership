-- ipa_membership : initial schema. Never edit after it is applied; add 002_*.sql.
BEGIN;

CREATE TYPE file_kind AS ENUM ('PHOTO','SIGNATURE');

CREATE TABLE admin_users (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         TEXT NOT NULL,
  full_name     TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  failed_logins INT NOT NULL DEFAULT 0,
  locked_until  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX admin_users_email_uq ON admin_users (lower(email));

CREATE SEQUENCE application_sr_seq;

CREATE TABLE applications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sr_no           TEXT NOT NULL UNIQUE DEFAULT
    ('IPA-' || to_char(now() AT TIME ZONE 'Asia/Kolkata','YYYY') || '-' ||
     lpad(nextval('application_sr_seq')::text, 6, '0')),
  idempotency_key UUID NOT NULL UNIQUE,
  request_hash    TEXT NOT NULL,

  -- page 1
  full_name       TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  date_of_birth   DATE NOT NULL,
  sex             TEXT NOT NULL CHECK (sex IN ('MALE','FEMALE','OTHER')),
  pan_ciphertext  BYTEA,
  pan_iv          BYTEA,
  pan_tag         BYTEA,
  pan_last4       CHAR(4),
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

  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT pan_all_or_none CHECK (num_nulls(pan_ciphertext,pan_iv,pan_tag,pan_last4) IN (0,4))
);
CREATE INDEX applications_created_idx ON applications (created_at DESC);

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

-- table shape required by connect-pg-simple
CREATE TABLE user_sessions (
  sid    VARCHAR PRIMARY KEY,
  sess   JSON NOT NULL,
  expire TIMESTAMP(6) NOT NULL
);
CREATE INDEX user_sessions_expire_idx ON user_sessions (expire);

COMMIT;
