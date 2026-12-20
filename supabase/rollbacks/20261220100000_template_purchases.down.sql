-- Undo 20261220100000_template_purchases. The purchases themselves stay in
-- Stripe; export the table first if it has rows.
drop table if exists public.template_purchases;
