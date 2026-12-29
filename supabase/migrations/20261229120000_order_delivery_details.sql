-- Product checkout: one delivery fee per product, where an order is going,
-- and one open order per checkout.
-- Flat columns, like the address on public.businesses. All additive with
-- defaults, so existing products and orders stay valid; the tables' existing
-- grants and RLS policies cover the new columns.
alter table public.products
  -- Set by the owner. Charged once per product in an order, however many are bought. 0 = free.
  add column delivery_fee_cents integer not null default 0 check (delivery_fee_cents >= 0);

alter table public.orders
  -- The delivery fees in total_cents (total = subtotal + delivery), as charged at the time.
  add column delivery_cents integer not null default 0 check (delivery_cents >= 0),
  add column client_phone text not null default '',
  add column delivery_line1 text not null default '',
  add column delivery_line2 text not null default '',
  add column delivery_city text not null default '',
  add column delivery_region text not null default '',
  add column delivery_postcode text not null default '',
  add column delivery_country text not null default '' check (delivery_country ~ '^([A-Z]{2})?$'),
  -- Made by the client's browser, the same for every attempt at one checkout.
  add column checkout_key uuid;

-- A double click, a retry or a second request can't leave two payable orders.
create unique index orders_one_open_per_checkout_idx
  on public.orders (business_id, checkout_key)
  where status = 'pending' and checkout_key is not null;
