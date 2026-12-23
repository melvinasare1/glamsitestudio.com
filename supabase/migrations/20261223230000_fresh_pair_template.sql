-- Add the Fresh Pair (custom-colorway one-page nail studio) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('fresh-pair', 'Fresh Pair', 14)
on conflict (id) do nothing;
