-- Undo 20261130100000_retail_products.sql.
-- Turn off or revert the retail/shop dashboard pages and checkout code
-- first -- they read from and write to these tables.

drop table if exists public.order_items;
drop table if exists public.orders;
drop table if exists public.products;
