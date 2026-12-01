-- Add the Exhibit (gallery-show one-page hair salon) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('exhibit', 'Exhibit', 6)
on conflict (id) do nothing;
