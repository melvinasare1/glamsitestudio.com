-- Make the database's no-double-booking rule match the availability engine.
--
-- Before: appointments_no_double_booking compared bare [starts_at, ends_at)
-- for 'pending' and 'confirmed' only. The engine (packages/shared/src/booking.ts)
-- also keeps each appointment's service buffer free, so two simultaneous
-- bookings, a manual booking, or restoring a status could land inside a
-- buffer; and 'late' (still happening, client running behind) freed the slot.
--
-- After: each appointment snapshots its service's buffer (buffer_minutes) and
-- carries blocked_until = ends_at + buffer, kept by a trigger. The exclusion
-- constraint compares [starts_at, blocked_until) for 'pending', 'confirmed'
-- and 'late'. Two padded ranges overlap exactly when the engine says two
-- appointments clash, so the database is the final authority on both.
--
-- Existing rows take their current service's buffer. Any existing pair that
-- would clash under the new rule keeps a zero buffer (today's guarantee)
-- rather than failing the migration. If a 'late' appointment already overlaps
-- another live appointment outright, the migration stops with a message:
-- resolve those rows by hand first (see docs/database-changes.md).

alter table public.appointments
  add column buffer_minutes integer check (buffer_minutes is null or buffer_minutes between 0 and 240),
  add column blocked_until timestamptz;

update public.appointments a
set buffer_minutes = coalesce(
  (select s.buffer_minutes from public.services s where s.id = a.service_id and s.business_id = a.business_id),
  0
);

-- Every row in a buffer clash goes back to a zero buffer, all in one pass.
update public.appointments a
set buffer_minutes = 0
where a.staff_id is not null
  and a.status in ('pending', 'confirmed', 'late')
  and a.buffer_minutes > 0
  and exists (
    select 1 from public.appointments b
    where b.id <> a.id
      and b.staff_id = a.staff_id
      and b.status in ('pending', 'confirmed', 'late')
      and tstzrange(a.starts_at, a.ends_at + make_interval(mins => a.buffer_minutes), '[)')
       && tstzrange(b.starts_at, b.ends_at + make_interval(mins => b.buffer_minutes), '[)')
  );

update public.appointments set blocked_until = ends_at + make_interval(mins => buffer_minutes);

do $$
begin
  if exists (
    select 1 from public.appointments a
    join public.appointments b on b.staff_id = a.staff_id and b.id <> a.id
    where a.status = 'late'
      and b.status in ('pending', 'confirmed', 'late')
      and tstzrange(a.starts_at, a.ends_at, '[)') && tstzrange(b.starts_at, b.ends_at, '[)')
  ) then
    raise exception 'A "late" appointment overlaps another live appointment for the same person. Cancel or complete one of them, then run this migration again.';
  end if;
end;
$$;

alter table public.appointments
  alter column buffer_minutes set not null,
  alter column blocked_until set not null;

-- Fills the buffer from the service when an insert doesn't give one, and
-- keeps blocked_until in step. Security invoker: owners read their own
-- services through RLS; the booking API runs as the service role.
create function public.appointments_set_blocked_until()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.buffer_minutes is null then
    select s.buffer_minutes into new.buffer_minutes
    from public.services s
    where s.id = new.service_id and s.business_id = new.business_id;
    new.buffer_minutes := coalesce(new.buffer_minutes, 0);
  end if;
  new.blocked_until := new.ends_at + make_interval(mins => new.buffer_minutes);
  return new;
end;
$$;

create trigger appointments_set_blocked_until
before insert or update of starts_at, ends_at, buffer_minutes, blocked_until on public.appointments
for each row execute function public.appointments_set_blocked_until();

alter table public.appointments drop constraint appointments_no_double_booking;
alter table public.appointments add constraint appointments_no_double_booking exclude using gist (
  staff_id with =,
  tstzrange(starts_at, blocked_until, '[)') with &&
) where (staff_id is not null and status in ('pending', 'confirmed', 'late'));
