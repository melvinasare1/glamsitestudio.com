-- Live businesses are readable by anyone (businesses_read), and anon and
-- authenticated could select every column, including preview_token: the
-- secret that opens an owner's unpublished draft
-- (/sites/{slug}/preview/{token}). Anyone holding the public Supabase key
-- could read it for every live business.
--
-- Column privileges, on top of the unchanged row policy: anon and
-- authenticated can read every column except preview_token. owner_id stays
-- readable: the RLS policies on services, staff, products and the rest
-- filter live businesses with subqueries that reference it, and Postgres
-- checks column privileges inside those subqueries. It's a random user id
-- that can't be used to sign in or act as the owner.
-- Owners get their own preview token through server code (service role),
-- scoped to their own business (apps/dashboard/src/lib/business.ts).
-- Keep in step with BUSINESS_COLUMNS in packages/shared/src/mappers.ts.

revoke select on public.businesses from anon, authenticated;

grant select (
  id, owner_id, name, slug, template_id, status, custom_domain, custom_domain_verified,
  email, phone, address_line1, address_line2, city, postcode, country,
  timezone, currency, booking_mode, booking_url, content, published_at,
  created_at, updated_at, tax_rate_percent, referral_reward_cents,
  policies_text, terms_text
) on public.businesses to anon, authenticated;
