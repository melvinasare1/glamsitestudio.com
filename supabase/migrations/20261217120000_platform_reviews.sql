-- Reviews of Glam Site Studios from salon owners, shown on the marketing
-- home page as social proof. Real reviews only: an owner writes one from
-- their dashboard (asked 14 days after their site first goes live), staff
-- approve it in the admin, and the home page shows approved reviews the
-- owner agreed to share once there are at least 3.
--
-- One review per business. Owners can submit and read their own but never
-- change its status; approving and hiding is staff-only (service role).

create table public.platform_reviews (
  business_id uuid primary key references public.businesses (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  quote text not null check (char_length(quote) between 1 and 600),
  reviewer_name text not null check (char_length(reviewer_name) between 1 and 80),
  -- e.g. "Owner". Shown under the name.
  reviewer_role text not null default '' check (char_length(reviewer_role) <= 80),
  -- The owner agreed we can show the review, their name and their salon on our website.
  share_publicly boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger platform_reviews_set_updated_at
before update on public.platform_reviews
for each row execute function public.set_updated_at();

alter table public.platform_reviews enable row level security;

create policy platform_reviews_owner_select on public.platform_reviews
for select to authenticated
using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));

-- An owner can only ever create a pending review for their own business.
create policy platform_reviews_owner_insert on public.platform_reviews
for insert to authenticated
with check (
  status = 'pending'
  and business_id in (select id from public.businesses where owner_id = (select auth.uid()))
);

grant select, insert on public.platform_reviews to authenticated;
grant select, insert, update, delete on public.platform_reviews to service_role;

-- When we emailed an owner to ask for a review, so each owner is asked once.
-- Written only by the scheduled job (service role).
create table public.platform_review_requests (
  business_id uuid primary key references public.businesses (id) on delete cascade,
  emailed_at timestamptz not null default now()
);

alter table public.platform_review_requests enable row level security;

grant select, insert, update, delete on public.platform_review_requests to service_role;
