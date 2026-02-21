-- RLS verification script
-- Run: psql -f scripts/verify-rls.sql
-- Or paste into Supabase SQL editor

SELECT
  schemaname,
  tablename,
  rowsecurity AS rls_enabled,
  CASE WHEN rowsecurity THEN '✅' ELSE '❌ MISSING RLS' END AS status
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Show all policies per table
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
