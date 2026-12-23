-- Add Pivot (movement-studio one-page nail studio) to the template catalogue.
-- This is additive; existing template rows and business content are unchanged.
insert into public.templates (id, name, position)
values ('pivot', 'Pivot', 17)
on conflict (id) do nothing;
