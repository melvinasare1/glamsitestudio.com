-- Add the Curl Assembly (magazine-style one-page curl salon) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('curl-assembly', 'Curl Assembly', 8)
on conflict (id) do nothing;
