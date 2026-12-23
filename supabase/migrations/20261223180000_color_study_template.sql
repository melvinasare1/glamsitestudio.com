-- Add the Color Study (mixing-bench one-page color salon) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('color-study', 'Color Study', 10)
on conflict (id) do nothing;
