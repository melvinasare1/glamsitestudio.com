-- 20261104000000_finance_extras added businesses.tax_rate_percent but never
-- granted owners UPDATE on it. Since the Business details form updates every
-- column in one statement, Postgres's column-privilege check rejected the
-- whole update (not just that column) whenever a value was present for it —
-- which includes saving anything else on that page, currency included.
grant update (tax_rate_percent) on public.businesses to authenticated;
