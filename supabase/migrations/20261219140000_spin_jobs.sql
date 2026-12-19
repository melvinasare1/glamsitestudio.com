-- 360° spins for Hair Studio looks: an AI video of the camera circling the
-- model, cut into 36 frames with the background removed. A spin is a kind of
-- look job, so it shares the credits ledger, the one-charge/one-refund
-- guarantees and the owner-read policy of 20261219120000_look_jobs.
-- See docs/hair-studio-looks.md.

alter table public.look_jobs
  add column kind text not null default 'look' check (kind in ('look', 'spin')),
  -- The video model's opaque job reference, kept so a later request can ask
  -- whether the video is finished.
  add column video_operation jsonb,
  add column video_url text check (length(video_url) <= 2000),
  -- Cut-out frames, frame 0 facing front, then in even steps round the turn.
  add column frames text[] check (cardinality(frames) <= 72);

-- Replace "a ready look has its picture" with a rule for each kind.
alter table public.look_jobs drop constraint look_jobs_check;
alter table public.look_jobs add constraint look_jobs_ready_has_result check (
  status not in ('ready', 'approved')
  or (kind = 'look' and look_url is not null)
  or (kind = 'spin' and coalesce(cardinality(frames), 0) > 0)
);
