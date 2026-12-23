-- Undo 20261221100000_currency_confirmed.sql. Revert the dashboard code that
-- sets it first or not: it treats a missing column as "not confirmed".
-- Loses which owners have confirmed their currency.
revoke update (currency_confirmed_at) on public.businesses from authenticated;
revoke select (currency_confirmed_at) on public.businesses from authenticated;
alter table public.businesses drop column if exists currency_confirmed_at;
