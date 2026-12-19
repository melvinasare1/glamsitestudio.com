-- "Create look" jobs (Hair Studio): an owner's wig photo turned into an AI
-- picture of a person wearing it, with the background removed. Each job is
-- paid for with AI look credits (20261219100000_ai_credits); the owner
-- approves the result before it replaces the product photo.
-- See docs/hair-studio-looks.md.
--
-- Owners read their own jobs. Only server code (service role) writes, because
-- a job's status decides whether its credit is kept or refunded.

create table public.look_jobs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  status text not null default 'working'
    check (status in ('working', 'ready', 'approved', 'rejected', 'failed')),
  source_url text not null check (length(source_url) between 1 and 2000),
  look_url text check (length(look_url) <= 2000),
  model text not null check (length(model) <= 120),
  error text check (length(error) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status not in ('ready', 'approved') or look_url is not null)
);

create index look_jobs_product_idx on public.look_jobs (business_id, product_id, created_at desc);

-- One charge and at most one refund per job, so a retried request can't
-- charge twice or refund twice.
create unique index ai_credit_entries_one_charge_per_job
  on public.ai_credit_entries (look_job_id) where kind = 'look_charge';
create unique index ai_credit_entries_one_refund_per_job
  on public.ai_credit_entries (look_job_id) where kind = 'look_refund';

alter table public.look_jobs enable row level security;

create policy look_jobs_owner_read on public.look_jobs
  for select to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));

revoke all on public.look_jobs from anon, authenticated;
grant select on public.look_jobs to authenticated;
grant all on public.look_jobs to service_role;
