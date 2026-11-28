CREATE TABLE IF NOT EXISTS daily_hits (
  day TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  style TEXT NOT NULL,
  status INTEGER NOT NULL,
  hits INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, endpoint, style, status)
);
