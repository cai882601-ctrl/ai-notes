-- Soft delete support for notes
ALTER TABLE notes ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

-- Partial index for active notes queries
CREATE INDEX IF NOT EXISTS idx_notes_not_deleted ON notes (user_id, updated_at DESC) WHERE deleted_at IS NULL;

-- Partial index for trashed notes queries
CREATE INDEX IF NOT EXISTS idx_notes_deleted ON notes (user_id, deleted_at DESC) WHERE deleted_at IS NOT NULL;

-- Drop existing SELECT policy and recreate with soft-delete filter
DROP POLICY IF EXISTS "Users can view own notes" ON notes;
CREATE POLICY "Users can view own notes" ON notes
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Policy for viewing trashed notes
CREATE POLICY "Users can view own trashed notes" ON notes
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NOT NULL);

-- Allow users to update own notes (for soft delete)
DROP POLICY IF EXISTS "Users can update own notes" ON notes;
CREATE POLICY "Users can update own notes" ON notes
  FOR UPDATE USING (auth.uid() = user_id);
