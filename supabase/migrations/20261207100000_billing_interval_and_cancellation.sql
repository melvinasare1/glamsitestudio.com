-- Yearly billing and a self-serve cancel flow.
--
-- business_billing.billing_interval: 'month' (default, every existing row) or
--   'year' (ten times the monthly price, two months free). Every item on a
--   Stripe subscription shares one interval, so the booking add-on follows it.
-- business_billing.cancel_at_period_end: the owner asked to cancel; the plan
--   runs until current_period_end, then Stripe ends it. Undoable until then.
-- business_billing.retention_offer_used_at: when the owner took the one-time
--   "stay" offer in the cancel flow, so it is only ever given once.
-- cancellation_feedback: why owners cancel (or nearly did), written only by
--   server code and read by staff. Owners never read it back.

alter table public.business_billing
  add column billing_interval text not null default 'month' check (billing_interval in ('month', 'year')),
  add column cancel_at_period_end boolean not null default false,
  add column retention_offer_used_at timestamptz;

create table public.cancellation_feedback (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  reason text not null check (
    reason in ('too_expensive', 'not_enough_bookings', 'missing_feature', 'closing_business', 'switching', 'other')
  ),
  comment text not null default '' check (char_length(comment) <= 2000),
  outcome text not null check (outcome in ('cancelled', 'accepted_offer')),
  hosting_tier text not null,
  billing_interval text not null,
  created_at timestamptz not null default now()
);

create index cancellation_feedback_business_id_idx on public.cancellation_feedback (business_id, created_at);

-- Server code only (service role), like leads: RLS on, no policies.
alter table public.cancellation_feedback enable row level security;
revoke all on public.cancellation_feedback from anon, authenticated;
grant all on public.cancellation_feedback to service_role;
