-- Paid templates: a business buys a premium template once (Stripe Checkout
-- on the Glam Site Studios account) and may then use it for good. Hair Studio
-- is the first ($60, with $5 of AI look credit). Prices live in code
-- (packages/shared/src/templates.ts); this table records what was bought.
--
-- Owners read their own purchases. Only server code (service role) writes,
-- from a paid Checkout Session, whose id is unique so the webhook and the
-- dashboard's return page can both record it safely.

create table public.template_purchases (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  template_id text not null references public.templates (id),
  amount_cents integer not null check (amount_cents >= 0 and amount_cents <= 100000),
  currency text not null check (currency ~ '^[a-z]{3}$'),
  stripe_checkout_session_id text not null unique,
  created_at timestamptz not null default now(),
  -- One purchase per template per business.
  unique (business_id, template_id)
);

alter table public.template_purchases enable row level security;

create policy template_purchases_owner_read on public.template_purchases
  for select to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));

revoke all on public.template_purchases from anon, authenticated;
grant select on public.template_purchases to authenticated;
grant all on public.template_purchases to service_role;
