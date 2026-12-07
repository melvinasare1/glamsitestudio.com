-- Undo 20261207160000_business_status_enum.sql: status back to text with
-- the draft/live/paused check. No app code to revert. Same policy dance in
-- reverse; the recreated policies are identical.

drop policy businesses_read on public.businesses;
drop policy opening_hours_read on public.opening_hours;
drop policy service_categories_read on public.service_categories;
drop policy services_read on public.services;
drop policy staff_read on public.staff;
drop policy staff_services_read on public.staff_services;
drop policy products_read on public.products;

alter table public.businesses alter column status drop default;
alter table public.businesses alter column status type text using status::text;
alter table public.businesses alter column status set default 'draft';
alter table public.businesses
  add constraint businesses_status_check check (status in ('draft', 'live', 'paused'));

drop type public.business_status;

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
