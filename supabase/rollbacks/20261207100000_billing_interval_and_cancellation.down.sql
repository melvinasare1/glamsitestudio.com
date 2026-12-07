-- Undo 20261207100000_billing_interval_and_cancellation.sql.
-- Revert the yearly billing and cancel flow code first: the billing page,
-- its actions and the Stripe webhook read and write these columns.
-- Dropping cancellation_feedback loses every recorded cancellation reason.
-- Any business on yearly billing keeps its yearly Stripe subscription; only
-- our record of the interval is lost.

drop table if exists public.cancellation_feedback;

alter table public.business_billing
  drop column if exists retention_offer_used_at,
  drop column if exists cancel_at_period_end,
  drop column if exists billing_interval;
