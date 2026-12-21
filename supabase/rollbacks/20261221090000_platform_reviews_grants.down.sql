-- Undo 20261221090000_platform_reviews_grants.sql: restore the Supabase
-- default grants the tables had before. No app code depends on them.

grant all on public.platform_reviews to anon, authenticated;
grant all on public.platform_review_requests to anon, authenticated;
