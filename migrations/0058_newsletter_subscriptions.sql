CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, entity_type, entity_id)
);
CREATE INDEX IF NOT EXISTS newsletter_subscriptions_owner_idx ON newsletter_subscriptions (user_id)
