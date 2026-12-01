-- Add the Hair Studio (3D wig try-on shop) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('hair-studio', 'Hair Studio', 4)
on conflict (id) do nothing;
