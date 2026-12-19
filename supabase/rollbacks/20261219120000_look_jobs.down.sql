-- Undo 20261219120000_look_jobs.
drop index if exists public.ai_credit_entries_one_refund_per_job;
drop index if exists public.ai_credit_entries_one_charge_per_job;
drop table if exists public.look_jobs;
