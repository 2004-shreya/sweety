CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS readings (
  id           SERIAL PRIMARY KEY,
  user_id      INT  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  slot         TEXT NOT NULL CHECK (slot IN
    ('Morning (fasting)','After breakfast','After lunch','After dinner')),
  value        INT  NOT NULL CHECK (value BETWEEN 40 AND 600),
  created_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, reading_date, slot)
);
