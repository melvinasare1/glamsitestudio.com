-- The "Check your currency" setup step used to tick itself off whenever the
-- currency matched the country (every new business starts US / USD), so most
-- owners never actually checked it. It is now done only once the owner has
-- saved Business details, which holds the currency picker.
--
-- Additive. The app reads the column with its own query and treats a
-- missing column as "not confirmed", so the code can ship before or after
-- this runs. Not in BUSINESS_COLUMNS (packages/shared/src/mappers.ts): sites
-- never need it.
alter table public.businesses
  add column currency_confirmed_at timestamptz;

grant select (currency_confirmed_at) on public.businesses to authenticated;
grant update (currency_confirmed_at) on public.businesses to authenticated;

-- Sites already live were set up and checked before this step changed;
-- don't send their owners back to it.
update public.businesses
set currency_confirmed_at = coalesce(published_at, now())
where status = 'live';
