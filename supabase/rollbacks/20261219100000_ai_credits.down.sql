-- Undo 20261219100000_ai_credits.sql.
-- Revert the app code first (the billing page and the Stripe webhook read and
-- write this table). Loses every business's credit history and balance,
-- including paid top-ups: refund or record those before running this.

drop function public.charge_ai_credits(uuid, integer, uuid);
drop function public.grant_ai_welcome_credit(uuid, integer);
drop table public.ai_credit_entries;
