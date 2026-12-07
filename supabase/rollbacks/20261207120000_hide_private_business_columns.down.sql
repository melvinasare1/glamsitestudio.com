-- Undo 20261207120000_hide_private_business_columns.sql: anon and
-- authenticated can read every column of a visible business again,
-- including preview_token. The code that selects explicit
-- columns keeps working either way, so no code needs reverting first.

revoke select on public.businesses from anon, authenticated;
grant select on public.businesses to anon, authenticated;
