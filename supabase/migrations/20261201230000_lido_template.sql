-- Add the Lido (café-shopfront one-page hair salon) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('lido', 'Lido', 7)
on conflict (id) do nothing;
