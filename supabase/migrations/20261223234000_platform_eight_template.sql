-- Add the Platform Eight (transit-wayfinding one-page nail studio) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
-- Positions 13 to 15 are kept for Soft Kiln, Fresh Pair and Petal Press.
insert into public.templates (id, name, position)
values ('platform-eight', 'Platform Eight', 16)
on conflict (id) do nothing;
