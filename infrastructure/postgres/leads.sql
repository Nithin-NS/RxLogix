CREATE TABLE IF NOT EXISTS leads (
  reference uuid PRIMARY KEY,
  idempotency_key uuid UNIQUE NOT NULL,
  payload_hash text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('demo','partner','support','careers','registration','document')),
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS outbox (
  reference uuid PRIMARY KEY REFERENCES leads(reference),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','delivered')),
  attempts integer NOT NULL DEFAULT 0,
  next_at timestamptz NOT NULL DEFAULT to_timestamp(0),
  lease_until timestamptz NOT NULL DEFAULT to_timestamp(0)
);
CREATE INDEX IF NOT EXISTS outbox_ready ON outbox(status,next_at,lease_until);
CREATE TABLE IF NOT EXISTS visitor_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event text NOT NULL CHECK (event IN ('product_view','film_start','film_complete','demo_start','demo_submit')),
  product text NOT NULL DEFAULT '',
  page text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS web_vitals (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL CHECK (name IN ('LCP','INP','CLS')),
  value double precision NOT NULL CHECK (value >= 0),
  page text NOT NULL,
  device text NOT NULL CHECK (device IN ('mobile','desktop')),
  created_at timestamptz NOT NULL DEFAULT now()
);
