-- Undo 20261219140000_spin_jobs. Spin jobs go with it; their credit entries
-- stay in the ledger, so balances don't change.
delete from public.look_jobs where kind = 'spin';
alter table public.look_jobs drop constraint if exists look_jobs_ready_has_result;
alter table public.look_jobs add constraint look_jobs_check
  check (status not in ('ready', 'approved') or look_url is not null);
alter table public.look_jobs
  drop column if exists frames,
  drop column if exists video_url,
  drop column if exists video_operation,
  drop column if exists kind;
