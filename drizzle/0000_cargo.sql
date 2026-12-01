CREATE TABLE cargo (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT NOT NULL,
  tracking_code TEXT NOT NULL UNIQUE,
  direction TEXT NOT NULL CHECK (direction IN ('outgoing', 'incoming')),
  province TEXT NOT NULL,
  district TEXT NOT NULL,
  description TEXT NOT NULL,
  fee INTEGER NOT NULL CHECK (fee >= 0),
  created_at TEXT NOT NULL,
  paid_at TEXT,
  dispatched_at TEXT,
  arrived_at TEXT,
  vehicle TEXT,
  plate TEXT,
  driver TEXT
);
--> statement-breakpoint
CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
