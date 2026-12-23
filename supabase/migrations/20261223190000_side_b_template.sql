-- Add the Side B (listening-room one-page hair salon) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('side-b', 'Side B', 11)
on conflict (id) do nothing;
