-- Revert the application code first. Refuse to remove a template already in use.
delete from public.templates
where id = 'pivot'
  and not exists (select 1 from public.businesses where template_id = 'pivot');
