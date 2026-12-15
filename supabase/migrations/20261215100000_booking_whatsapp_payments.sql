-- Lets a business collect booking deposits by hand on WhatsApp instead of
-- through Stripe Connect (for salons in countries Stripe doesn't serve yet).
-- When set, and a deposit is due but no Stripe account is ready, the last
-- step of booking sends the client to WhatsApp with their booking details.
-- International format, digits only, no "+" (what wa.me expects),
-- e.g. 233542935941. Null = off.
alter table public.booking_settings
  add column whatsapp_payment_number text
    check (whatsapp_payment_number is null or whatsapp_payment_number ~ '^[1-9][0-9]{7,14}$');
