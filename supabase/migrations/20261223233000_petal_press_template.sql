-- Add the Petal Press (botanical linocut one-page nail studio) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('petal-press', 'Petal Press', 15)
on conflict (id) do nothing;
