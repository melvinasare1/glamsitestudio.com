-- Undo 20261229120000_order_delivery_details.sql.
-- Revert the product checkout and dashboard code first: it writes these columns.
-- This permanently deletes the delivery address and phone of every order,
-- and every delivery fee owners have set.
-- Export any orders that still have to be sent before running it.

drop index if exists public.orders_one_open_per_checkout_idx;

alter table public.orders
  drop column if exists checkout_key,
  drop column if exists delivery_country,
  drop column if exists delivery_postcode,
  drop column if exists delivery_region,
  drop column if exists delivery_city,
  drop column if exists delivery_line2,
  drop column if exists delivery_line1,
  drop column if exists client_phone,
  drop column if exists delivery_cents;

alter table public.products
  drop column if exists delivery_fee_cents;
