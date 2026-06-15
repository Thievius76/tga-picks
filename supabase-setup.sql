-- Run this in your Supabase project's SQL Editor (Dashboard > SQL Editor > New Query)
-- ─────────────────────────────────────────────────────────────────────────────

-- Table 1: Shared game state (winners, locked status, categories)
CREATE TABLE IF NOT EXISTS tga_state (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 2: Player picks
CREATE TABLE IF NOT EXISTS tga_players (
  name TEXT PRIMARY KEY,
  picks JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE tga_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE tga_players ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read/write (this is a private friends app, no auth needed)
CREATE POLICY "allow all on tga_state" ON tga_state FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow all on tga_players" ON tga_players FOR ALL USING (true) WITH CHECK (true);

-- Enable realtime for live score updates
ALTER PUBLICATION supabase_realtime ADD TABLE tga_state;
ALTER PUBLICATION supabase_realtime ADD TABLE tga_players;

-- Seed initial state rows so upserts work cleanly
INSERT INTO tga_state (key, value) VALUES
  ('winners', '{}'),
  ('locked', '{"locked": false}'),
  ('categories', '{}')
ON CONFLICT (key) DO NOTHING;
