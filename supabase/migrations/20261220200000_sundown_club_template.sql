-- Add the Sundown Club (swim-club one-page nail studio) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('sundown-club', 'Sundown Club', 9)
on conflict (id) do nothing;
