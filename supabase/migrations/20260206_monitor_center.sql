-- Monitor Center: 3 tables + RLS + indexes

-- 1. monitor_tasks (monitoring keywords/jobs)
CREATE TABLE IF NOT EXISTS monitor_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  keyword TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'paused', 'error')),
  sources JSONB NOT NULL DEFAULT '["search_engine"]'::jsonb,
  source_config JSONB DEFAULT '{}'::jsonb,
  schedule_type TEXT NOT NULL DEFAULT 'daily' CHECK (schedule_type IN ('hourly', 'six_hours', 'daily', 'weekly', 'custom')),
  cron_expression TEXT,
  item_count INTEGER NOT NULL DEFAULT 0,
  last_collected_at TIMESTAMPTZ,
  next_run_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. monitor_items (collected entries)
CREATE TABLE IF NOT EXISTS monitor_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES monitor_tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  source_name TEXT,
  source_type TEXT NOT NULL DEFAULT 'search_engine' CHECK (source_type IN ('search_engine', 'rss', 'social')),
  summary TEXT,
  image_url TEXT,
  url_hash TEXT NOT NULL,
  title_normalized TEXT,
  is_duplicate BOOLEAN NOT NULL DEFAULT false,
  duplicate_of UUID REFERENCES monitor_items(id),
  published_at TIMESTAMPTZ,
  collected_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. monitor_reports (AI-generated summaries)
CREATE TABLE IF NOT EXISTS monitor_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES monitor_tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ai_summary TEXT,
  item_count INTEGER NOT NULL DEFAULT 0,
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  converted_note_id UUID REFERENCES notes(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_monitor_tasks_user_id ON monitor_tasks(user_id);
CREATE INDEX idx_monitor_tasks_status ON monitor_tasks(status);
CREATE INDEX idx_monitor_tasks_next_run ON monitor_tasks(next_run_at) WHERE status = 'running';

CREATE INDEX idx_monitor_items_task_id ON monitor_items(task_id);
CREATE INDEX idx_monitor_items_user_id ON monitor_items(user_id);
CREATE INDEX idx_monitor_items_url_hash ON monitor_items(url_hash);
CREATE INDEX idx_monitor_items_collected_at ON monitor_items(collected_at DESC);
CREATE INDEX idx_monitor_items_is_duplicate ON monitor_items(is_duplicate) WHERE is_duplicate = false;

CREATE INDEX idx_monitor_reports_task_id ON monitor_reports(task_id);
CREATE INDEX idx_monitor_reports_user_id ON monitor_reports(user_id);

-- RLS Policies
ALTER TABLE monitor_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE monitor_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE monitor_reports ENABLE ROW LEVEL SECURITY;

-- monitor_tasks: users can only access their own tasks
CREATE POLICY "Users can view own monitor tasks"
  ON monitor_tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own monitor tasks"
  ON monitor_tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own monitor tasks"
  ON monitor_tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own monitor tasks"
  ON monitor_tasks FOR DELETE USING (auth.uid() = user_id);

-- monitor_items: users can only access their own items
CREATE POLICY "Users can view own monitor items"
  ON monitor_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own monitor items"
  ON monitor_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own monitor items"
  ON monitor_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own monitor items"
  ON monitor_items FOR DELETE USING (auth.uid() = user_id);

-- monitor_reports: users can only access their own reports
CREATE POLICY "Users can view own monitor reports"
  ON monitor_reports FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own monitor reports"
  ON monitor_reports FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own monitor reports"
  ON monitor_reports FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own monitor reports"
  ON monitor_reports FOR DELETE USING (auth.uid() = user_id);

-- Updated_at trigger function (reuse if exists)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_monitor_tasks_updated_at
  BEFORE UPDATE ON monitor_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_monitor_reports_updated_at
  BEFORE UPDATE ON monitor_reports
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
