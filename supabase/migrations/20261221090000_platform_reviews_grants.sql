-- Tighten the table grants on the owner reviews tables to match
-- template_purchases. 20261217120000_platform_reviews granted only what each
-- role needs, but Supabase's default privileges had already given anon and
-- authenticated every privilege on new tables (including TRUNCATE, which
-- row-level security does not stop). Rows were still protected by RLS; this
-- removes the extra privileges so the grants say the same thing.

revoke all on public.platform_reviews from anon, authenticated;
revoke all on public.platform_review_requests from anon, authenticated;

grant select, insert on public.platform_reviews to authenticated;
grant select, insert, update, delete on public.platform_reviews to service_role;
grant select, insert, update, delete on public.platform_review_requests to service_role;
