-- LogLens schema. Deliberately has NO extra indexes yet: you add them in
-- 002_indexes.sql after measuring the slow queries (TODO Q1, Q2).

CREATE TABLE IF NOT EXISTS services (
  id    smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL UNIQUE,  -- UNIQUE creates an index automatically
  team  text NOT NULL
);

CREATE TABLE IF NOT EXISTS logs (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,  -- PRIMARY KEY creates an index automatically
  service_id  smallint NOT NULL REFERENCES services (id),       -- a foreign key does NOT create an index
  created_at  timestamptz NOT NULL,
  level       text NOT NULL CHECK (level IN ('debug', 'info', 'warn', 'error')),
  method      text,
  route       text,      -- the route pattern, e.g. /orders/:id
  path        text,      -- the actual URL path, e.g. /orders/48213
  status      smallint,
  latency_ms  integer CHECK (latency_ms >= 0),
  request_id  uuid,
  message     text NOT NULL,
  payload     jsonb      -- extra context; stack traces for errors (large)
);

INSERT INTO services (name, team) VALUES
  ('gateway', 'platform'),
  ('auth', 'identity'),
  ('users', 'identity'),
  ('orders', 'commerce'),
  ('payments', 'commerce'),
  ('inventory', 'commerce'),
  ('search', 'discovery'),
  ('notifications', 'engagement')
ON CONFLICT (name) DO NOTHING;
