CREATE TABLE IF NOT EXISTS ztp_owner_state (
  id integer PRIMARY KEY CHECK (id = 1),
  version integer NOT NULL DEFAULT 0,
  records jsonb NOT NULL DEFAULT '{"accounts":[],"activities":[],"campaigns":[],"evidence":[]}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO ztp_owner_state(id) VALUES (1) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS ztp_sessions (
  digest text PRIMARY KEY, expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS ztp_login_limits (
  bucket text PRIMARY KEY, attempts integer NOT NULL, expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS ztp_owner_audit (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, action text NOT NULL,
  record_id text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ztp_private_files (
  id uuid PRIMARY KEY, name text NOT NULL, mime text NOT NULL,
  bytes bytea NOT NULL CHECK(octet_length(bytes) BETWEEN 1 AND 1048576),
  created_at timestamptz NOT NULL DEFAULT now()
);
