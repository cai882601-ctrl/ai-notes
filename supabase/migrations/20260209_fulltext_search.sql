-- Full-text search function for notes
CREATE OR REPLACE FUNCTION search_notes_fulltext(
  query TEXT,
  p_user_id UUID,
  p_limit INTEGER DEFAULT 20
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  content TEXT,
  updated_at TIMESTAMPTZ,
  rank REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    n.id,
    n.title,
    n.content,
    n.updated_at,
    ts_rank(
      setweight(to_tsvector('english', COALESCE(n.title, '')), 'A') ||
      setweight(to_tsvector('english', COALESCE(n.content, '')), 'B'),
      plainto_tsquery('english', query)
    ) AS rank
  FROM notes n
  WHERE n.user_id = p_user_id
    AND n.deleted_at IS NULL
    AND (
      to_tsvector('english', COALESCE(n.title, '')) ||
      to_tsvector('english', COALESCE(n.content, ''))
    ) @@ plainto_tsquery('english', query)
  ORDER BY rank DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- GIN index for full-text search performance
CREATE INDEX IF NOT EXISTS idx_notes_fulltext ON notes
  USING GIN ((
    setweight(to_tsvector('english', COALESCE(title, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(content, '')), 'B')
  ));
