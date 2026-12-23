-- Add the Take One (cinematic one-page hair salon) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('take-one', 'Take One', 12)
on conflict (id) do nothing;
