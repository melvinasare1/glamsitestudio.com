-- AI look credits: what an owner spends to turn a wig photo into AI pictures
-- of a person wearing it (Hair Studio). A ledger, not a balance column: the
-- balance is the sum of a business's entries, so every change is on record
-- and a Stripe top-up can't be counted twice (its Checkout Session id is
-- unique). See docs/hair-studio-looks.md.
--
-- Owners read their own entries. Only server code (service role) writes,
-- through the two functions below, so the welcome credit is granted once and
-- a charge can never take the balance below zero, even with two requests at
-- the same time.

create table public.ai_credit_entries (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  kind text not null check (kind in ('welcome', 'top_up', 'look_charge', 'look_refund')),
  -- Credits are dollars-and-cents of the platform's own money (USD), not a
  -- salon's currency: they pay for AI image generation, which we buy in USD.
  amount_cents integer not null check (amount_cents <> 0 and abs(amount_cents) <= 100000),
  stripe_checkout_session_id text unique,
  -- The look job a charge or refund belongs to (look_jobs arrives with the
  -- look generation migration; no foreign key until then).
  look_job_id uuid,
  created_at timestamptz not null default now(),
  check ((kind = 'look_charge') = (amount_cents < 0)),
  check (kind <> 'top_up' or stripe_checkout_session_id is not null)
);

create index ai_credit_entries_business_id_idx on public.ai_credit_entries (business_id, created_at desc);
-- One welcome credit per business, ever.
create unique index ai_credit_entries_one_welcome on public.ai_credit_entries (business_id) where kind = 'welcome';

alter table public.ai_credit_entries enable row level security;

create policy ai_credit_entries_owner_read on public.ai_credit_entries
  for select to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));

revoke all on public.ai_credit_entries from anon, authenticated;
grant select on public.ai_credit_entries to authenticated;
grant all on public.ai_credit_entries to service_role;

-- Grants the welcome credit once; later calls do nothing. Returns true if it
-- was granted by this call.
create function public.grant_ai_welcome_credit(p_business_id uuid, p_amount_cents integer)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  with inserted as (
    insert into public.ai_credit_entries (business_id, kind, amount_cents)
    values (p_business_id, 'welcome', p_amount_cents)
    on conflict (business_id) where kind = 'welcome' do nothing
    returning 1
  )
  select exists (select 1 from inserted);
$$;

-- Takes p_amount_cents from the business's balance for a look job, or
-- returns false without writing anything if the balance is too low. The
-- per-business lock makes two charges at once queue instead of both passing
-- the balance check.
create function public.charge_ai_credits(p_business_id uuid, p_amount_cents integer, p_look_job_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  balance integer;
begin
  if p_amount_cents <= 0 then
    raise exception 'charge must be positive';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('ai_credits:' || p_business_id::text, 0));
  select coalesce(sum(amount_cents), 0) into balance
    from public.ai_credit_entries where business_id = p_business_id;
  if balance < p_amount_cents then
    return false;
  end if;
  insert into public.ai_credit_entries (business_id, kind, amount_cents, look_job_id)
  values (p_business_id, 'look_charge', -p_amount_cents, p_look_job_id);
  return true;
end;
$$;

revoke all on function public.grant_ai_welcome_credit(uuid, integer) from public, anon, authenticated;
revoke all on function public.charge_ai_credits(uuid, integer, uuid) from public, anon, authenticated;
grant execute on function public.grant_ai_welcome_credit(uuid, integer) to service_role;
grant execute on function public.charge_ai_credits(uuid, integer, uuid) to service_role;
