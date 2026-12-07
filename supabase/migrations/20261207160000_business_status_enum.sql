-- businesses.status becomes a real enum (public.business_status) instead of
-- text with a check constraint. Same three values; the point is that
-- Supabase's table editor offers them as a dropdown.
--
-- Postgres won't change a column's type while a row policy reads it, so the
-- seven read policies that compare status are dropped and recreated with
-- identical rules. The app is unaffected: PostgREST turns 'live' etc. into
-- the enum, and BusinessStatus in packages/shared/src/types.ts is unchanged.
--
-- Adding a value later: alter type public.business_status add value '...'.
-- Removing or renaming one needs a migration like this one.

create type public.business_status as enum ('draft', 'live', 'paused');

drop policy businesses_read on public.businesses;
drop policy opening_hours_read on public.opening_hours;
drop policy service_categories_read on public.service_categories;
drop policy services_read on public.services;
drop policy staff_read on public.staff;
drop policy staff_services_read on public.staff_services;
drop policy products_read on public.products;

alter table public.businesses drop constraint businesses_status_check;
alter table public.businesses alter column status drop default;
alter table public.businesses
  alter column status type public.business_status using status::public.business_status;
alter table public.businesses alter column status set default 'draft';

create policy businesses_read on public.businesses
  for select to anon, authenticated
  using (status = 'live' or owner_id = (select auth.uid()));

create policy opening_hours_read on public.opening_hours
  for select to anon, authenticated
  using (business_id in (select id from public.businesses where status = 'live' or owner_id = (select auth.uid())));

create policy service_categories_read on public.service_categories
  for select to anon, authenticated
  using (business_id in (select id from public.businesses where status = 'live' or owner_id = (select auth.uid())));

create policy staff_services_read on public.staff_services
  for select to anon, authenticated
  using (business_id in (select id from public.businesses where status = 'live' or owner_id = (select auth.uid())));

create policy services_read on public.services
  for select to anon, authenticated
  using (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
    or (is_visible and business_id in (select id from public.businesses where status = 'live'))
  );

create policy staff_read on public.staff
  for select to anon, authenticated
  using (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
    or (is_visible and business_id in (select id from public.businesses where status = 'live'))
  );

create policy products_read on public.products
  for select to anon, authenticated
  using (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
    or (is_active and business_id in (select id from public.businesses where status = 'live'))
  );
