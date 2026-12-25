CREATE TABLE IF NOT EXISTS safety_intake (
  reference uuid PRIMARY KEY,
  test_reference text NOT NULL,
  received_at timestamptz NOT NULL,
  status text NOT NULL CHECK (status IN ('restricted-pending','acknowledged'))
);
