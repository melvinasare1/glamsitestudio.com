-- Add the Soft Kiln (ceramics-workshop one-page nail studio) template to the catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('soft-kiln', 'Soft Kiln', 13)
on conflict (id) do nothing;
