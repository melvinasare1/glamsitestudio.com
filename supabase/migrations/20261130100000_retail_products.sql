-- Retail add-on: lets an existing salon/lash-brow business sell products
-- (wigs, extensions, hair care) alongside its booking site, reusing the same
-- Stripe Connect account bookings already pay into. Not a new business
-- niche -- see docs/build-plan.md and AGENTS.md rule 3.
--
-- product_variants (colour/length variants) is deferred -- see
-- docs/follow-ups.md -- so order_items snapshots name/price directly
-- against products, the same way appointments snapshot service_name against
-- services.

create table public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  description text not null default '',
  category text not null default '',
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'GBP' check (currency ~ '^[A-Z]{3}$'),
  thumbnail_url text not null default '',
  -- Path to a 3D try-on model (e.g. Supabase Storage), null if this product
  -- has no try-on experience yet.
  model_url text,
  is_active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, business_id)
);

create index products_business_id_idx on public.products (business_id, position);

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  -- Clients have no accounts, same as appointments.
  client_name text not null default '',
  client_email text not null default '',
  status text not null default 'pending' check (
    status in ('pending', 'paid', 'fulfilled', 'refunded', 'cancelled')
  ),
  subtotal_cents integer not null check (subtotal_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  currency text not null default 'GBP' check (currency ~ '^[A-Z]{3}$'),
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, business_id)
);

create index orders_business_id_idx on public.orders (business_id, created_at desc);

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null,
  business_id uuid not null references public.businesses (id) on delete cascade,
  product_id uuid,
  -- Snapshot of what was bought, so editing/deleting a product doesn't
  -- rewrite order history -- same reasoning as appointments.service_name.
  name_snapshot text not null,
  price_cents_snapshot integer not null check (price_cents_snapshot >= 0),
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  foreign key (order_id, business_id) references public.orders (id, business_id) on delete cascade,
  foreign key (product_id, business_id) references public.products (id, business_id) on delete set null (product_id)
);

create index order_items_order_id_idx on public.order_items (order_id, business_id);
create index order_items_product_id_idx on public.order_items (product_id, business_id);

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Products: hidden/draft rows are only visible to the owner, same as services.
create policy products_read on public.products
  for select to anon, authenticated
  using (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
    or (is_active and business_id in (select id from public.businesses where status = 'live'))
  );
create policy products_owner_insert on public.products
  for insert to authenticated
  with check (business_id in (select id from public.businesses where owner_id = (select auth.uid())));
create policy products_owner_update on public.products
  for update to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())))
  with check (business_id in (select id from public.businesses where owner_id = (select auth.uid())));
create policy products_owner_delete on public.products
  for delete to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));

-- Orders/order_items are created by server code (the Stripe webhook, using
-- the service role), never inserted by an owner or a client directly --
-- same reasoning as leads/enquiries. Owners can read their orders and move
-- status forward (e.g. marking one fulfilled), nothing else.
create policy orders_owner_read on public.orders
  for select to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));
create policy orders_owner_update on public.orders
  for update to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())))
  with check (business_id in (select id from public.businesses where owner_id = (select auth.uid())));

create policy order_items_owner_read on public.order_items
  for select to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())));

-- ---------------------------------------------------------------------------
-- Table privileges (least privilege on top of RLS)
-- ---------------------------------------------------------------------------

revoke all on public.products, public.orders, public.order_items from anon, authenticated;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;

grant all on public.products, public.orders, public.order_items to service_role;
