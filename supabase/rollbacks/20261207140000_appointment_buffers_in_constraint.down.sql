-- Undo 20261207140000_appointment_buffers_in_constraint.sql.
-- Goes back to the bare [starts_at, ends_at) rule for 'pending' and
-- 'confirmed'. Revert the app code first: the booking API reads
-- blocked_until. Loses each appointment's buffer snapshot.

alter table public.appointments drop constraint appointments_no_double_booking;
alter table public.appointments add constraint appointments_no_double_booking exclude using gist (
  staff_id with =,
  tstzrange(starts_at, ends_at, '[)') with &&
) where (staff_id is not null and status in ('pending', 'confirmed'));

drop trigger appointments_set_blocked_until on public.appointments;
drop function public.appointments_set_blocked_until();

alter table public.appointments
  drop column blocked_until,
  drop column buffer_minutes;
