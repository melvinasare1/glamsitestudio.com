-- Hair Studio: a 360° photo spin and a specs list per product.
-- spin_frames: ordered image URLs (frame 0 faces front, then clockwise in
--   even steps), made in the dashboard from a turntable video.
-- details: label/value rows, e.g. [{"label":"Length","value":"24\""}].
-- Additive; the table's existing grants and RLS policies cover both columns.
alter table public.products
  add column spin_frames text[] not null default '{}'
    check (cardinality(spin_frames) <= 72),
  add column details jsonb not null default '[]'::jsonb
    check (jsonb_typeof(details) = 'array' and jsonb_array_length(details) <= 12);
