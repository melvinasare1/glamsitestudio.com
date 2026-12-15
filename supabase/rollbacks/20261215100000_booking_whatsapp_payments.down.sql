-- Undo 20261215100000_booking_whatsapp_payments.sql.
-- Revert the app code first (it reads whatsapp_payment_number with
-- select *, so it keeps working, but the WhatsApp step disappears).
-- Loses each business's WhatsApp payment number.

alter table public.booking_settings drop column whatsapp_payment_number;
