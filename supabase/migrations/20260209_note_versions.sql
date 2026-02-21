-- Note version history
CREATE TABLE IF NOT EXISTS note_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id UUID NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  title TEXT NOT NULL DEFAULT '',
  content TEXT,
  version_number INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE note_versions ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view own note versions" ON note_versions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own note versions" ON note_versions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own note versions" ON note_versions
  FOR DELETE USING (auth.uid() = user_id);

-- Index for fast version lookup
CREATE INDEX IF NOT EXISTS idx_note_versions_note_id ON note_versions (note_id, version_number DESC);
