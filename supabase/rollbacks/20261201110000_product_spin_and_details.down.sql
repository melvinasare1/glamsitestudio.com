-- Revert the product 360° spin and specs columns. Revert the dashboard and
-- site code that reads/writes them first. This deletes any saved spins/specs.
alter table public.products
  drop column if exists spin_frames,
  drop column if exists details;
