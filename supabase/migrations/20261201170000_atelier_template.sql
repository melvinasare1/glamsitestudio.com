-- Add the Atelier (flagship one-page hair salon) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('atelier', 'Atelier', 5)
on conflict (id) do nothing;
