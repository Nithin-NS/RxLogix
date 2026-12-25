-- Apply to existing rxlogix databases after reviewing and backing up.
BEGIN;
ALTER TABLE leads DROP CONSTRAINT IF EXISTS leads_kind_check;
ALTER TABLE leads ADD CONSTRAINT leads_kind_check CHECK (kind IN ('demo','partner','support','careers','registration','document'));
CREATE TABLE IF NOT EXISTS web_vitals (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL CHECK (name IN ('LCP','INP','CLS')),
  value double precision NOT NULL CHECK (value >= 0),
  page text NOT NULL,
  device text NOT NULL CHECK (device IN ('mobile','desktop')),
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
