// Applies supabase/migrations to an in-memory Postgres and checks the
// row-level security and booking rules. Run with `npm run test:db`.
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";
import { readFileSync, readdirSync } from "fs";

const migrationsDir = new URL("../migrations/", import.meta.url);
const baseline = readdirSync(migrationsDir)
  .filter((file) => file.endsWith(".sql"))
  .sort()
  .map((file) => readFileSync(new URL(file, migrationsDir), "utf8"))
  .join("\n");

// Minimal stand-ins for what Supabase provides.
const supabaseStub = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema extensions;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text, owner uuid);
create function storage.foldername(name text) returns text[] language sql as $$ select string_to_array(name, '/') $$;
grant usage on schema public to anon, authenticated, service_role;
grant usage on schema storage to anon, authenticated, service_role;
alter table storage.objects enable row level security;
grant all on storage.objects to anon, authenticated, service_role;
grant select on storage.buckets to anon, authenticated, service_role;
`;

// The column list user-scoped clients select (packages/shared/src/mappers.ts);
// must stay within what the migrations grant to anon and authenticated.
const BUSINESS_COLUMNS = readFileSync(new URL("../../packages/shared/src/mappers.ts", import.meta.url), "utf8")
  .match(/BUSINESS_COLUMNS =\s*"([^"]+)"/)[1];

const db = new PGlite({ extensions: { btree_gist } });
await db.exec(supabaseStub);
await db.exec(baseline);
console.log("baseline applied");

const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
let failures = 0;

async function as(role, uid, fn) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid ?? ""}', false); set role ${role};`);
  try {
    return await fn();
  } finally {
    await db.exec("reset role;");
  }
}
function check(name, ok, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
}
async function rejects(fn) {
  try {
    await fn();
    return null;
  } catch (e) {
    return e.message;
  }
}

// Seed as service role: two salons, A live and B draft.
await db.exec(`
insert into auth.users values ('${A}', 'a@example.com'), ('${B}', 'b@example.com');
insert into public.businesses (id, owner_id, name, slug, status) values
  ('10000000-0000-0000-0000-00000000000a', '${A}', 'Salon A', 'salon-a', 'live'),
  ('10000000-0000-0000-0000-00000000000b', '${B}', 'Salon B', 'salon-b', 'draft');
insert into public.business_billing (business_id) values
  ('10000000-0000-0000-0000-00000000000a'), ('10000000-0000-0000-0000-00000000000b');
insert into public.email_notification_settings (business_id) values
  ('10000000-0000-0000-0000-00000000000a'), ('10000000-0000-0000-0000-00000000000b');
insert into public.email_usage (business_id, year_month, sent_count) values
  ('10000000-0000-0000-0000-00000000000a', '2026-11', 5),
  ('10000000-0000-0000-0000-00000000000b', '2026-11', 3);
insert into public.services (id, business_id, name, duration_minutes, price_cents, is_visible) values
  ('20000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-00000000000a', 'Cut', 60, 4500, true),
  ('20000000-0000-0000-0000-0000000000a2', '10000000-0000-0000-0000-00000000000a', 'Secret', 30, 100, false),
  ('20000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-00000000000b', 'B cut', 60, 4000, true);
insert into public.staff (id, business_id, name) values
  ('30000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-00000000000a', 'Ama'),
  ('30000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-00000000000b', 'Bea');
insert into public.clients (id, business_id, name, email) values
  ('40000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-00000000000a', 'Client A', 'c@a.com');
insert into public.appointments (business_id, client_id, service_id, staff_id, service_name, starts_at, ends_at) values
  ('10000000-0000-0000-0000-00000000000a', '40000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-00000000000a',
   '30000000-0000-0000-0000-00000000000a', 'Cut', '2026-11-01 10:00+00', '2026-11-01 11:00+00');
`);

// Anonymous visitors
await as("anon", null, async () => {
  const b = await db.query("select slug from public.businesses order by slug");
  check("anon sees only live businesses", b.rows.map((r) => r.slug).join() === "salon-a", b.rows.map((r) => r.slug).join());
  const s = await db.query("select name from public.services order by name");
  check("anon sees only visible services of live businesses", s.rows.map((r) => r.name).join() === "Cut", s.rows.map((r) => r.name).join());
  check("anon cannot read billing", Boolean(await rejects(() => db.query("select * from public.business_billing"))));
  check("anon cannot read email_usage", Boolean(await rejects(() => db.query("select * from public.email_usage"))));
  check("anon cannot read email_notification_settings", Boolean(await rejects(() => db.query("select * from public.email_notification_settings"))));
  check("anon cannot read clients", Boolean(await rejects(() => db.query("select * from public.clients"))));
  check("anon cannot read appointments", Boolean(await rejects(() => db.query("select * from public.appointments"))));
  check("anon cannot insert enquiries", Boolean(await rejects(() => db.query(
    "insert into public.enquiries (business_id, name, message) values ('10000000-0000-0000-0000-00000000000a','x','hi')"))));
  check("anon cannot update a business", Boolean(await rejects(() => db.query("update public.businesses set name = 'x'"))));
  check("anon cannot read preview tokens", Boolean(await rejects(() => db.query("select preview_token from public.businesses"))));
  check("anon cannot select * from businesses", Boolean(await rejects(() => db.query("select * from public.businesses"))));
  const pub = await db.query(`select ${BUSINESS_COLUMNS} from public.businesses`);
  check("anon can select BUSINESS_COLUMNS (what the site loads)", pub.rows.length === 1 && pub.rows[0].slug === "salon-a");
});

// Owners can't read preview tokens with their own key either (only server code can)
await as("authenticated", A, async () => {
  check("owner cannot read preview tokens directly", Boolean(await rejects(() => db.query("select preview_token from public.businesses"))));
  const own = await db.query(`select ${BUSINESS_COLUMNS} from public.businesses where owner_id = '${A}'`);
  check("owner can select BUSINESS_COLUMNS for their own business", own.rows.length === 1);
});

// Owner B (draft salon)
await as("authenticated", B, async () => {
  const b = await db.query("select slug from public.businesses order by slug");
  check("owner B sees live A and own draft B", b.rows.map((r) => r.slug).join() === "salon-a,salon-b", b.rows.map((r) => r.slug).join());
  const billing = await db.query("select business_id from public.business_billing");
  check("owner B reads only own billing", billing.rows.length === 1 && billing.rows[0].business_id.endsWith("b"));
  const emailUsage = await db.query("select business_id from public.email_usage");
  check("owner B reads only own email_usage", emailUsage.rows.length === 1 && emailUsage.rows[0].business_id.endsWith("b"));
  const emailSettings = await db.query("select business_id from public.email_notification_settings");
  check("owner B reads only own email_notification_settings", emailSettings.rows.length === 1 && emailSettings.rows[0].business_id.endsWith("b"));
  check("owner B cannot write email_usage directly", Boolean(await rejects(() => db.query("update public.email_usage set sent_count = 999"))));
  // RLS allows this; tier-gating happens at the app layer, intentionally not enforced here.
  const settingsUpdate = await db.query(
    "update public.email_notification_settings set client_booking_confirmation_enabled = false where business_id = '10000000-0000-0000-0000-00000000000b'");
  check("owner B can write own email_notification_settings", settingsUpdate.affectedRows === 1);
  const clients = await db.query("select * from public.clients");
  check("owner B cannot see A's clients", clients.rows.length === 0);
  const appts = await db.query("select * from public.appointments");
  check("owner B cannot see A's appointments", appts.rows.length === 0);
  const upd = await db.query("update public.businesses set name = 'Hacked' where slug = 'salon-a'");
  check("owner B cannot update A", upd.affectedRows === 0);
  const ins = await rejects(() => db.query(
    "insert into public.services (business_id, name, duration_minutes) values ('10000000-0000-0000-0000-00000000000a', 'x', 30)"));
  check("owner B cannot add services to A", Boolean(ins));
  const mine = await db.query("update public.businesses set name = 'Salon B2', content = '{\"hero\":{}}' where slug = 'salon-b'");
  check("owner B can update own name and content", mine.affectedRows === 1);
  check("owner B cannot change own slug", Boolean(await rejects(() => db.query("update public.businesses set slug = 'new' where slug = 'salon-b'"))));
  check("owner B cannot verify own domain", Boolean(await rejects(() => db.query("update public.businesses set custom_domain_verified = true where slug = 'salon-b'"))));
  check("owner B cannot write billing", Boolean(await rejects(() => db.query("update public.business_billing set subscription_status = 'active'"))));
  check("owner B cannot create a business directly", Boolean(await rejects(() => db.query(
    `insert into public.businesses (owner_id, name, slug) values ('${B}', 'Free', 'free-site')`))));
  const st = await rejects(() => db.query(
    "insert into public.staff_services (business_id, staff_id, service_id) values ('10000000-0000-0000-0000-00000000000b', '30000000-0000-0000-0000-00000000000b', '20000000-0000-0000-0000-00000000000a')"));
  check("cannot link own staff to another salon's service", Boolean(st));
  check("owner B cannot upload into A's media folder", Boolean(await rejects(() => db.query(
    "insert into storage.objects (bucket_id, name) values ('site-media', '10000000-0000-0000-0000-00000000000a/x.jpg')"))));
  const okUpload = await db.query(
    "insert into storage.objects (bucket_id, name) values ('site-media', '10000000-0000-0000-0000-00000000000b/x.jpg')");
  check("owner B can upload into own media folder", okUpload.affectedRows === 1);
});

// Owner A: booking rules
await as("authenticated", A, async () => {
  const s = await db.query("select name from public.services order by name");
  check("owner A sees own hidden services", s.rows.map((r) => r.name).join() === "Cut,Secret", s.rows.map((r) => r.name).join());
  const overlap = await rejects(() => db.query(`insert into public.appointments (business_id, staff_id, service_name, starts_at, ends_at)
    values ('10000000-0000-0000-0000-00000000000a', '30000000-0000-0000-0000-00000000000a', 'Cut', '2026-11-01 10:30+00', '2026-11-01 11:30+00')`));
  check("double booking the same stylist is rejected", Boolean(overlap), overlap ?? "");
  const backToBack = await db.query(`insert into public.appointments (business_id, staff_id, service_name, starts_at, ends_at)
    values ('10000000-0000-0000-0000-00000000000a', '30000000-0000-0000-0000-00000000000a', 'Cut', '2026-11-01 11:00+00', '2026-11-01 12:00+00')`);
  check("back-to-back appointments are allowed", backToBack.affectedRows === 1);
  await db.query(`update public.appointments set status = 'cancelled' where starts_at = '2026-11-01 10:00+00'`);
  const rebook = await db.query(`insert into public.appointments (business_id, staff_id, service_name, starts_at, ends_at)
    values ('10000000-0000-0000-0000-00000000000a', '30000000-0000-0000-0000-00000000000a', 'Cut', '2026-11-01 10:00+00', '2026-11-01 11:00+00')`);
  check("a cancelled slot can be rebooked", rebook.affectedRows === 1);
  await db.query("delete from public.services where name = 'Cut'");
  const kept = await db.query("select count(*)::int as n, count(service_id)::int as linked from public.appointments");
  check("deleting a service keeps appointments and clears the link", kept.rows[0].n === 3 && kept.rows[0].linked === 0, JSON.stringify(kept.rows[0]));
  const cat = await db.query("insert into public.service_categories (business_id, name) values ('10000000-0000-0000-0000-00000000000a', 'Colour') returning id");
  await db.query(`insert into public.services (business_id, category_id, name, duration_minutes) values ('10000000-0000-0000-0000-00000000000a', '${cat.rows[0].id}', 'Balayage', 180)`);
  await db.query(`delete from public.service_categories where id = '${cat.rows[0].id}'`);
  const svc = await db.query("select category_id from public.services where name = 'Balayage'");
  check("deleting a category keeps its services, uncategorised", svc.rows[0].category_id === null);
});

// Booking clients (public booking runs as the service role; owners can add clients by hand)
await as("anon", null, async () => {
  check("anon cannot create booking clients", Boolean(await rejects(() => db.query(
    "select public.upsert_booking_client('10000000-0000-0000-0000-00000000000a', 'X', 'x@x.com', '')"))));
});
await as("authenticated", A, async () => {
  const first = await db.query("select public.upsert_booking_client('10000000-0000-0000-0000-00000000000a', 'Efua', 'Efua@Mail.com', '') as id");
  const again = await db.query("select public.upsert_booking_client('10000000-0000-0000-0000-00000000000a', 'Efua M', ' efua@mail.com ', '07700 900123') as id");
  check("same email in any case reuses the client", first.rows[0].id === again.rows[0].id);
  const row = await db.query(`select name, email, phone from public.clients where id = '${first.rows[0].id}'`);
  check("repeat booking keeps the name and fills a missing phone",
    row.rows[0].name === "Efua" && row.rows[0].email === "efua@mail.com" && row.rows[0].phone === "07700 900123", JSON.stringify(row.rows[0]));
  const noEmail1 = await db.query("select public.upsert_booking_client('10000000-0000-0000-0000-00000000000a', 'Walk-in', '', '0123') as id");
  const noEmail2 = await db.query("select public.upsert_booking_client('10000000-0000-0000-0000-00000000000a', 'Walk-in', '', '0123') as id");
  check("clients without email get their own records", noEmail1.rows[0].id !== noEmail2.rows[0].id);
  check("owner A cannot add clients to salon B", Boolean(await rejects(() => db.query(
    "select public.upsert_booking_client('10000000-0000-0000-0000-00000000000b', 'X', 'x@x.com', '')"))));
  check("cancelled_by only allows client or business", Boolean(await rejects(() => db.query(
    "update public.appointments set cancelled_by = 'someone'"))));
});

// ---------------------------------------------------------------------------
// Booking conflicts: the database is the final authority
// (supabase/migrations/20261207140000_appointment_buffers_in_constraint.sql)
// ---------------------------------------------------------------------------
{
  const BIZ = "10000000-0000-0000-0000-00000000000a";
  const AMA = "30000000-0000-0000-0000-00000000000a";
  const CEE = "30000000-0000-0000-0000-0000000000a3";
  const TREAT_A = "20000000-0000-0000-0000-0000000000a5"; // 60 min + 15 min buffer
  const TREAT_B = "20000000-0000-0000-0000-0000000000a6"; // 30 min + 15 min buffer
  await db.exec(`
    insert into public.staff (id, business_id, name) values ('${CEE}', '${BIZ}', 'Cee');
    insert into public.services (id, business_id, name, duration_minutes, buffer_minutes) values
      ('${TREAT_A}', '${BIZ}', 'Treatment A', 60, 15),
      ('${TREAT_B}', '${BIZ}', 'Treatment B', 30, 15);
  `);
  const D = "2026-12-14"; // a Monday, clear of the rows above
  const book = (staff, service, start, end, status = "confirmed", extra = "") => db.query(
    `insert into public.appointments (business_id, staff_id, service_id, service_name, starts_at, ends_at, status${extra ? ", " + extra.split("=")[0] : ""})
     values ('${BIZ}', '${staff}', '${service}', 'x', '${D} ${start}+00', '${D} ${end}+00', '${status}'${extra ? ", " + extra.split("=")[1] : ""})
     returning id, buffer_minutes, blocked_until`);
  const attempt = async (...args) => {
    try { return { row: (await book(...args)).rows[0] }; } catch (e) { return { error: e.message }; }
  };
  // Rejected by the no-double-booking rule specifically, not by some other error.
  const clash = (message) => /appointments_no_double_booking/.test(message ?? "");

  const a = await book(AMA, TREAT_A, "17:00", "18:00");
  check("an appointment snapshots its service's buffer", a.rows[0].buffer_minutes === 15, JSON.stringify(a.rows[0]));
  check("blocked_until is the end plus the buffer",
    new Date(a.rows[0].blocked_until).toISOString() === `${D}T18:15:00.000Z`, String(a.rows[0].blocked_until));

  // Two clients press Book for the same person and time at once. Both passed
  // the app's availability check; the database lets exactly one through.
  // (PGlite has one connection, so the inserts are serialised: the same
  // result Postgres gives two real transactions, where the second waits on
  // the first's exclusion-constraint lock, then fails.)
  const race = await Promise.allSettled([
    book(CEE, TREAT_B, "17:00", "17:30"),
    book(CEE, TREAT_B, "17:00", "17:30"),
  ]);
  const won = race.filter((r) => r.status === "fulfilled").length;
  const lost = race.filter((r) => r.status === "rejected" && /appointments_no_double_booking/.test(r.reason.message)).length;
  check("simultaneous bookings for one person and time: one wins, one is rejected", won === 1 && lost === 1, `won ${won}, lost ${lost}`);

  check("another person can be booked at the same time", !(await attempt(CEE, TREAT_A, "09:00", "10:00")).error);
  check("overlap with a different duration is rejected", clash((await attempt(AMA, TREAT_B, "17:45", "18:15")).error));
  check("starting inside the previous appointment's buffer (18:05) is rejected",
    clash((await attempt(AMA, TREAT_B, "18:05", "18:35")).error));
  check("the new appointment's own buffer can't run into the next one (16:20 + 30 + 15 > 17:00)",
    clash((await attempt(AMA, TREAT_B, "16:20", "16:50")).error));
  check("16:15 (ends with its buffer exactly at 17:00) is allowed", !(await attempt(AMA, TREAT_B, "16:15", "16:45")).error);
  check("18:15 (right after the buffer) is allowed", !(await attempt(AMA, TREAT_B, "18:15", "18:45")).error);

  // blocked_until can't be forged shorter.
  await db.query(`update public.appointments set blocked_until = starts_at + interval '1 minute' where id = '${a.rows[0].id}'`);
  const kept = await db.query(`select blocked_until from public.appointments where id = '${a.rows[0].id}'`);
  check("blocked_until is always recomputed from the end and buffer",
    new Date(kept.rows[0].blocked_until).toISOString() === `${D}T18:15:00.000Z`);

  // Statuses
  const p = await book(AMA, TREAT_A, "12:00", "13:00", "pending");
  check("a pending booking (awaiting payment) holds the slot", clash((await attempt(AMA, TREAT_A, "12:30", "13:30")).error));
  await db.query(`update public.appointments set status = 'cancelled', cancelled_at = now() where id = '${p.rows[0].id}'`);
  const rebooked = await attempt(AMA, TREAT_A, "12:00", "13:00");
  check("a cancelled (or expired) booking releases the slot", !rebooked.error, rebooked.error ?? "");
  check("reinstating a lapsed hold after someone else booked the time is rejected (the late-payment refund case)",
    clash(await rejects(() => db.query(`update public.appointments set status = 'confirmed', cancelled_at = null where id = '${p.rows[0].id}'`))));
  await db.query(`update public.appointments set status = 'late' where id = '${rebooked.row.id}'`);
  check("a client running late still holds the slot", clash((await attempt(AMA, TREAT_B, "12:30", "13:00")).error));
  const free = await book(AMA, TREAT_A, "10:00", "11:00", "pending");
  await db.query(`update public.appointments set status = 'cancelled' where id = '${free.rows[0].id}'`);
  const back = await db.query(`update public.appointments set status = 'confirmed', cancelled_at = null where id = '${free.rows[0].id}'`);
  check("a lapsed hold whose time is still free can be reinstated", back.affectedRows === 1);
  for (const [status, start, end] of [["completed", "14:00", "14:30"], ["no_show", "15:00", "15:30"]]) {
    await book(CEE, TREAT_B, start, end, status);
    check(`a ${status} appointment doesn't block the time`, !(await attempt(CEE, TREAT_B, start, end)).error);
  }

  // Moving an appointment (no rescheduling feature yet; an owner edit or a future one) is checked the same way.
  check("moving an appointment into another's buffer is rejected",
    clash(await rejects(() => db.query(`update public.appointments set starts_at = '${D} 18:05+00', ends_at = '${D} 19:05+00' where id = '${rebooked.row.id}'`))));

  // Manual booking by the owner, through RLS, with no buffer given: the trigger fills it.
  await as("authenticated", A, async () => {
    const manual = await rejects(() => db.query(`insert into public.appointments (business_id, staff_id, service_id, service_name, starts_at, ends_at, source)
      values ('${BIZ}', '${AMA}', '${TREAT_B}', 'x', '${D} 18:50+00', '${D} 19:20+00', 'manual')`));
    check("a manual booking inside another's buffer is rejected", clash(manual), manual ?? "");
    const ok = await db.query(`insert into public.appointments (business_id, staff_id, service_id, service_name, starts_at, ends_at, source)
      values ('${BIZ}', '${AMA}', '${TREAT_B}', 'x', '${D} 20:00+00', '${D} 20:30+00', 'manual') returning buffer_minutes`);
    check("a manual booking takes its service's buffer", ok.rows[0].buffer_minutes === 15);
  });
  await as("authenticated", B, async () => {
    const foreign = await rejects(() => db.query(`insert into public.appointments (business_id, staff_id, service_name, starts_at, ends_at)
      values ('10000000-0000-0000-0000-00000000000b', '${AMA}', 'x', '${D} 08:00+00', '${D} 08:30+00')`));
    check("another salon's staff member can't be booked", Boolean(foreign));
  });
}

// The migration on existing data: buffers are backfilled, and a pair that
// would clash under the new rule keeps zero buffers instead of failing.
{
  const files = readdirSync(migrationsDir).filter((file) => file.endsWith(".sql")).sort();
  const cut = files.indexOf("20261207140000_appointment_buffers_in_constraint.sql");
  const sql = (list) => list.map((file) => readFileSync(new URL(file, migrationsDir), "utf8")).join("\n");
  const old = new PGlite({ extensions: { btree_gist } });
  await old.exec(supabaseStub);
  await old.exec(sql(files.slice(0, cut)));
  await old.exec(`
    insert into auth.users values ('${A}', 'a@example.com');
    insert into public.businesses (id, owner_id, name, slug, status) values ('10000000-0000-0000-0000-00000000000a', '${A}', 'Salon A', 'salon-a', 'live');
    insert into public.staff (id, business_id, name) values ('30000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-00000000000a', 'Ama');
    insert into public.services (id, business_id, name, duration_minutes, buffer_minutes) values
      ('20000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-00000000000a', 'Cut', 60, 15);
    insert into public.appointments (business_id, staff_id, service_id, service_name, starts_at, ends_at) values
      ('10000000-0000-0000-0000-00000000000a', '30000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-00000000000a', 'clash 1', '2026-12-01 10:00+00', '2026-12-01 11:00+00'),
      ('10000000-0000-0000-0000-00000000000a', '30000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-00000000000a', 'clash 2', '2026-12-01 11:00+00', '2026-12-01 12:00+00'),
      ('10000000-0000-0000-0000-00000000000a', '30000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-00000000000a', 'alone', '2026-12-02 10:00+00', '2026-12-02 11:00+00');
  `);
  const applied = await rejects(() => old.exec(sql(files.slice(cut))));
  check("the buffer migration applies to existing back-to-back appointments", !applied, applied ?? "");
  const rows = await old.query("select service_name, buffer_minutes from public.appointments order by service_name");
  check("existing appointments get their service's buffer, except a pair that would clash",
    JSON.stringify(rows.rows) === JSON.stringify([
      { service_name: "alone", buffer_minutes: 15 },
      { service_name: "clash 1", buffer_minutes: 0 },
      { service_name: "clash 2", buffer_minutes: 0 },
    ]), JSON.stringify(rows.rows));
  await old.close();
}

const badSlug = await rejects(() => db.query(`insert into public.businesses (owner_id, name, slug) values ('${A}', 'X', 'dashboard')`));
check("reserved slugs are rejected", Boolean(badSlug));

const statusType = await db.query(
  "select udt_name from information_schema.columns where table_schema = 'public' and table_name = 'businesses' and column_name = 'status'");
check("business status is the business_status enum", statusType.rows[0]?.udt_name === "business_status", statusType.rows[0]?.udt_name);
const badStatus = await rejects(() => db.query(`update public.businesses set status = 'archived' where slug = 'salon-a'`));
check("an unknown business status is rejected", Boolean(badStatus));

{
  // The rollback goes back to text, and the migration applies again after it.
  const enumFile = "20261207160000_business_status_enum";
  const down = readFileSync(new URL(`../rollbacks/${enumFile}.down.sql`, import.meta.url), "utf8");
  const up = readFileSync(new URL(`${enumFile}.sql`, migrationsDir), "utf8");
  await db.exec("begin");
  const downFailed = await rejects(() => db.exec(down));
  const afterDown = await db.query(
    "select data_type from information_schema.columns where table_schema = 'public' and table_name = 'businesses' and column_name = 'status'");
  const upFailed = await rejects(() => db.exec(up));
  await db.exec("rollback");
  check("the business status rollback restores text", !downFailed && afterDown.rows[0]?.data_type === "text", downFailed ?? afterDown.rows[0]?.data_type);
  check("the business status migration reapplies after its rollback", !upFailed, upFailed ?? "");
}

// ---------------------------------------------------------------------------
// Owner reviews of the platform (20261217120000_platform_reviews.sql)
// ---------------------------------------------------------------------------
{
  const SALON_A = "10000000-0000-0000-0000-00000000000a";
  const SALON_B = "10000000-0000-0000-0000-00000000000b";
  await as("anon", null, async () => {
    check("anon cannot read owner reviews", Boolean(await rejects(() => db.query("select * from public.platform_reviews"))));
  });
  await as("authenticated", A, async () => {
    const insertOwn = await rejects(() => db.query(
      `insert into public.platform_reviews (business_id, rating, quote, reviewer_name, share_publicly) values ('${SALON_A}', 5, 'Love it', 'Ama', true)`));
    check("an owner can review their own business", !insertOwn, insertOwn ?? "");
    check("an owner cannot review another business", Boolean(await rejects(() => db.query(
      `insert into public.platform_reviews (business_id, rating, quote, reviewer_name) values ('${SALON_B}', 5, 'Fake', 'X')`))));
    const own = await db.query("select status from public.platform_reviews");
    check("an owner sees only their own review, as pending", own.rows.length === 1 && own.rows[0].status === "pending");
    check("an owner cannot approve their own review", Boolean(await rejects(() => db.query(
      "update public.platform_reviews set status = 'approved'"))));
    check("an owner cannot read review requests", Boolean(await rejects(() => db.query("select * from public.platform_review_requests"))));
  });
  await as("authenticated", B, async () => {
    check("an owner cannot submit an approved review", Boolean(await rejects(() => db.query(
      `insert into public.platform_reviews (business_id, rating, quote, reviewer_name, status) values ('${SALON_B}', 5, 'Hi', 'B', 'approved')`))));
    check("a rating above 5 is rejected", Boolean(await rejects(() => db.query(
      `insert into public.platform_reviews (business_id, rating, quote, reviewer_name) values ('${SALON_B}', 6, 'Hi', 'B')`))));
    const others = await db.query("select * from public.platform_reviews");
    check("another owner cannot read salon A's review", others.rows.length === 0);
  });

  const file = "20261217120000_platform_reviews";
  const down = readFileSync(new URL(`../rollbacks/${file}.down.sql`, import.meta.url), "utf8");
  const up = readFileSync(new URL(`${file}.sql`, migrationsDir), "utf8");
  await db.exec("begin");
  const downFailed = await rejects(() => db.exec(down));
  const upFailed = await rejects(() => db.exec(up));
  await db.exec("rollback");
  check("the platform reviews rollback runs", !downFailed, downFailed ?? "");
  check("the platform reviews migration reapplies after its rollback", !upFailed, upFailed ?? "");

  // 20261221090000_platform_reviews_grants: no grants beyond what the app needs.
  const grants = await db.query(`select grantee, table_name, privilege_type from information_schema.role_table_grants
    where table_name in ('platform_reviews', 'platform_review_requests') and grantee in ('anon', 'authenticated')
    order by 1, 2, 3`);
  check("only owners' select and insert on reviews are granted",
    grants.rows.map((row) => `${row.grantee}:${row.table_name}:${row.privilege_type}`).join(",")
      === "authenticated:platform_reviews:INSERT,authenticated:platform_reviews:SELECT",
    JSON.stringify(grants.rows));
  const grantsFile = "20261221090000_platform_reviews_grants";
  const grantsDown = readFileSync(new URL(`../rollbacks/${grantsFile}.down.sql`, import.meta.url), "utf8");
  const grantsUp = readFileSync(new URL(`${grantsFile}.sql`, migrationsDir), "utf8");
  await db.exec("begin");
  const grantsDownFailed = await rejects(() => db.exec(grantsDown));
  const grantsUpFailed = await rejects(() => db.exec(grantsUp));
  await db.exec("rollback");
  check("the review grants rollback runs and the migration reapplies after it", !grantsDownFailed && !grantsUpFailed,
    grantsDownFailed ?? grantsUpFailed ?? "");
}

{
  // AI look credits: a ledger only the server writes, never below zero.
  const bizA = "10000000-0000-0000-0000-00000000000a";
  const bizB = "10000000-0000-0000-0000-00000000000b";
  const job = "50000000-0000-0000-0000-00000000000a";
  const welcome = async (biz) => (await db.query(`select public.grant_ai_welcome_credit('${biz}', 500) as ok`)).rows[0].ok;
  const charge = async (biz, cents) => (await db.query(`select public.charge_ai_credits('${biz}', ${cents}, '${job}') as ok`)).rows[0].ok;
  const balance = async (biz) =>
    Number((await db.query(`select coalesce(sum(amount_cents), 0) as b from public.ai_credit_entries where business_id = '${biz}'`)).rows[0].b);

  check("the welcome credit is granted once", (await welcome(bizA)) === true && (await welcome(bizA)) === false && (await balance(bizA)) === 500);
  check("a charge within the balance goes through", (await charge(bizA, 450)) === true && (await balance(bizA)) === 50);
  check("a charge over the balance is refused and writes nothing", (await charge(bizA, 100)) === false && (await balance(bizA)) === 50);
  const topUpWithoutSession = await rejects(() =>
    db.query(`insert into public.ai_credit_entries (business_id, kind, amount_cents) values ('${bizA}', 'top_up', 500)`));
  check("a top-up needs its Stripe Checkout Session", Boolean(topUpWithoutSession));
  await db.query(
    `insert into public.ai_credit_entries (business_id, kind, amount_cents, stripe_checkout_session_id) values ('${bizA}', 'top_up', 500, 'cs_test_1')`);
  const sameSessionTwice = await rejects(() =>
    db.query(`insert into public.ai_credit_entries (business_id, kind, amount_cents, stripe_checkout_session_id) values ('${bizA}', 'top_up', 500, 'cs_test_1')`));
  check("a Stripe top-up can't be counted twice", Boolean(sameSessionTwice) && (await balance(bizA)) === 550);
  await welcome(bizB);

  await as("authenticated", A, async () => {
    const rows = await db.query("select business_id from public.ai_credit_entries");
    check("owner A reads only own credit entries", rows.rows.length > 0 && rows.rows.every((r) => r.business_id === bizA));
    check("owner A cannot add credit", Boolean(await rejects(() =>
      db.query(`insert into public.ai_credit_entries (business_id, kind, amount_cents) values ('${bizA}', 'welcome', 9999)`))));
    check("owner A cannot change credit entries", Boolean(await rejects(() => db.query("update public.ai_credit_entries set amount_cents = 9999"))));
    check("owner A cannot call the credit functions", Boolean(await rejects(() => db.query(`select public.grant_ai_welcome_credit('${bizA}', 500)`))));
  });
  await as("anon", null, async () => {
    check("anon cannot read credit entries", Boolean(await rejects(() => db.query("select * from public.ai_credit_entries"))));
  });

  const down = readFileSync(new URL("../rollbacks/20261219100000_ai_credits.down.sql", import.meta.url), "utf8");
  const up = readFileSync(new URL("20261219100000_ai_credits.sql", migrationsDir), "utf8");
  await db.exec("begin");
  const downFailed = await rejects(() => db.exec(down));
  const upFailed = await rejects(() => db.exec(up));
  await db.exec("rollback");
  check("the AI credits rollback runs and the migration reapplies after it", !downFailed && !upFailed, downFailed ?? upFailed ?? "");
}

{
  // Look jobs: owners read their own; only the server writes; one charge and one refund per job.
  const bizA = "10000000-0000-0000-0000-00000000000a";
  const bizB = "10000000-0000-0000-0000-00000000000b";
  await db.query(`insert into public.products (id, business_id, name, price_cents, currency) values
    ('60000000-0000-0000-0000-00000000000a', '${bizA}', 'Bob wig', 4999, 'USD'),
    ('60000000-0000-0000-0000-00000000000b', '${bizB}', 'Long wave', 5999, 'USD')`);
  const jobA = (await db.query(`insert into public.look_jobs (business_id, product_id, source_url, model)
    values ('${bizA}', '60000000-0000-0000-0000-00000000000a', 'https://x.test/a.webp', 'test') returning id`)).rows[0].id;
  await db.query(`insert into public.look_jobs (business_id, product_id, source_url, model)
    values ('${bizB}', '60000000-0000-0000-0000-00000000000b', 'https://x.test/b.webp', 'test')`);
  check("a ready look needs its picture", Boolean(await rejects(() =>
    db.query(`update public.look_jobs set status = 'ready' where id = '${jobA}'`))));
  const charged = (await db.query(`select public.charge_ai_credits('${bizA}', 50, '${jobA}') as ok`)).rows[0].ok;
  const chargedTwice = await rejects(() => db.query(`select public.charge_ai_credits('${bizA}', 50, '${jobA}')`));
  check("a look job is charged once", charged === true && Boolean(chargedTwice));
  const refund = `insert into public.ai_credit_entries (business_id, kind, amount_cents, look_job_id) values ('${bizA}', 'look_refund', 50, '${jobA}')`;
  await db.query(refund);
  check("a look job is refunded at most once", Boolean(await rejects(() => db.query(refund))));

  await as("authenticated", A, async () => {
    const rows = await db.query("select business_id from public.look_jobs");
    check("owner A reads only own look jobs", rows.rows.length === 1 && rows.rows[0].business_id === bizA);
    check("owner A cannot create look jobs", Boolean(await rejects(() => db.query(`insert into public.look_jobs (business_id, product_id, source_url, model)
      values ('${bizA}', '60000000-0000-0000-0000-00000000000a', 'https://x.test/c.webp', 'test')`))));
    check("owner A cannot change look jobs", Boolean(await rejects(() => db.query("update public.look_jobs set status = 'failed'"))));
  });
  await as("anon", null, async () => {
    check("anon cannot read look jobs", Boolean(await rejects(() => db.query("select * from public.look_jobs"))));
  });

  const down = readFileSync(new URL("../rollbacks/20261219120000_look_jobs.down.sql", import.meta.url), "utf8");
  const up = readFileSync(new URL("20261219120000_look_jobs.sql", migrationsDir), "utf8");
  await db.exec("begin");
  const downFailed = await rejects(() => db.exec(down));
  const upFailed = await rejects(() => db.exec(up));
  await db.exec("rollback");
  check("the look jobs rollback runs and the migration reapplies after it", !downFailed && !upFailed, downFailed ?? upFailed ?? "");
}

{
  // Spin jobs: a ready spin needs frames; the rollback undoes it cleanly.
  const bizA = "10000000-0000-0000-0000-00000000000a";
  const spin = (await db.query(`insert into public.look_jobs (business_id, product_id, source_url, model, kind)
    values ('${bizA}', '60000000-0000-0000-0000-00000000000a', 'https://x.test/a.webp', 'test', 'spin') returning id`)).rows[0].id;
  check("a ready spin needs its frames", Boolean(await rejects(() =>
    db.query(`update public.look_jobs set status = 'ready' where id = '${spin}'`))));
  check("a ready spin with frames is accepted", !(await rejects(() =>
    db.query(`update public.look_jobs set status = 'ready', frames = array['https://x.test/0.webp'] where id = '${spin}'`))));
  check("a ready look still needs its picture", Boolean(await rejects(() =>
    db.query(`update public.look_jobs set status = 'ready', frames = array['https://x.test/0.webp'] where kind = 'look'`))));
  check("an unknown job kind is refused", Boolean(await rejects(() =>
    db.query(`update public.look_jobs set kind = 'model' where id = '${spin}'`))));
  await as("authenticated", A, async () => {
    check("owner A cannot change spin jobs", Boolean(await rejects(() => db.query(`update public.look_jobs set frames = '{}' where id = '${spin}'`))));
  });

  const down = readFileSync(new URL("../rollbacks/20261219140000_spin_jobs.down.sql", import.meta.url), "utf8");
  const up = readFileSync(new URL("20261219140000_spin_jobs.sql", migrationsDir), "utf8");
  await db.exec("begin");
  const downFailed = await rejects(() => db.exec(down));
  const upFailed = await rejects(() => db.exec(up));
  await db.exec("rollback");
  check("the spin jobs rollback runs and the migration reapplies after it", !downFailed && !upFailed, downFailed ?? upFailed ?? "");
}

{
  // Template purchases: owners read their own; only the server writes; one per template and per session.
  const bizA = "10000000-0000-0000-0000-00000000000a";
  const bizB = "10000000-0000-0000-0000-00000000000b";
  await db.query(`insert into public.templates (id, name, position) values ('hair-studio', 'Hair Studio', 4) on conflict (id) do nothing`);
  const buy = (biz, session) => `insert into public.template_purchases (business_id, template_id, amount_cents, currency, stripe_checkout_session_id)
    values ('${biz}', 'hair-studio', 6000, 'usd', '${session}')`;
  await db.query(buy(bizA, "cs_test_a"));
  await db.query(buy(bizB, "cs_test_b"));
  check("a template is bought once per business", Boolean(await rejects(() => db.query(buy(bizA, "cs_test_a2")))));
  check("a checkout session records one purchase", Boolean(await rejects(() => db.query(buy(bizB, "cs_test_a")))));
  await as("authenticated", A, async () => {
    const rows = await db.query("select business_id from public.template_purchases");
    check("owner A reads only own template purchases", rows.rows.length === 1 && rows.rows[0].business_id === bizA);
    check("owner A cannot record a purchase", Boolean(await rejects(() => db.query(buy(bizA, "cs_test_free")))));
    check("owner A cannot change a purchase", Boolean(await rejects(() => db.query("update public.template_purchases set amount_cents = 0"))));
  });
  await as("anon", null, async () => {
    check("anon cannot read template purchases", Boolean(await rejects(() => db.query("select * from public.template_purchases"))));
  });

  const down = readFileSync(new URL("../rollbacks/20261220100000_template_purchases.down.sql", import.meta.url), "utf8");
  const up = readFileSync(new URL("20261220100000_template_purchases.sql", migrationsDir), "utf8");
  await db.exec("begin");
  const downFailed = await rejects(() => db.exec(down));
  const upFailed = await rejects(() => db.exec(up));
  await db.exec("rollback");
  check("the template purchases rollback runs and the migration reapplies after it", !downFailed && !upFailed, downFailed ?? upFailed ?? "");
}

// 20261221100000_currency_confirmed: owners confirm their own currency only.
{
  const bizA = "10000000-0000-0000-0000-00000000000a";
  await as("authenticated", A, async () => {
    const failed = await rejects(() => db.query("update public.businesses set currency_confirmed_at = now() where id = '" + bizA + "'"));
    check("an owner can confirm their currency", !failed, failed ?? "");
    const read = await db.query("select currency_confirmed_at from public.businesses where id = '" + bizA + "'");
    check("an owner reads their currency confirmation", read.rows.length === 1 && read.rows[0].currency_confirmed_at !== null);
  });
  await as("authenticated", B, async () => {
    await db.query("update public.businesses set currency_confirmed_at = null where id = '" + bizA + "'");
  });
  const after = await db.query("select currency_confirmed_at from public.businesses where id = '" + bizA + "'");
  check("another owner cannot clear it", after.rows[0].currency_confirmed_at !== null);

  const down = readFileSync(new URL("../rollbacks/20261221100000_currency_confirmed.down.sql", import.meta.url), "utf8");
  const up = readFileSync(new URL("20261221100000_currency_confirmed.sql", migrationsDir), "utf8");
  await db.exec("begin");
  const downFailed = await rejects(() => db.exec(down));
  const upFailed = await rejects(() => db.exec(up));
  await db.exec("rollback");
  check("the currency confirmation rollback runs and the migration reapplies after it", !downFailed && !upFailed, downFailed ?? upFailed ?? "");
}

{
  // Product orders: delivery details stay with their own salon, and one checkout has one open order.
  const bizA = "10000000-0000-0000-0000-00000000000a";
  const bizB = "10000000-0000-0000-0000-00000000000b";
  const key = "70000000-0000-0000-0000-000000000001";
  const order = (biz, status = "pending") => `insert into public.orders
    (business_id, status, subtotal_cents, total_cents, checkout_key, client_phone, delivery_line1, delivery_city, delivery_postcode, delivery_country)
    values ('${biz}', '${status}', 4999, 4999, '${key}', '020 7946 0000', '1 Test Road', 'London', 'N1 1AA', 'GB')`;
  await db.query(order(bizA));
  check("one checkout can't have two open orders", Boolean(await rejects(() => db.query(order(bizA)))));
  check("another salon's checkout is unaffected", !(await rejects(() => db.query(order(bizB)))));
  await db.query(`update public.orders set status = 'cancelled' where business_id = '${bizA}' and checkout_key = '${key}'`);
  check("a checkout can start again once its open order is cancelled", !(await rejects(() => db.query(order(bizA)))));
  check("an order from before checkout details is still valid", !(await rejects(() =>
    db.query(`insert into public.orders (business_id, subtotal_cents, total_cents) values ('${bizA}', 100, 100), ('${bizA}', 100, 100)`))));
  check("a product's delivery fee starts free and can't be negative", (await db.query(
    "select bool_and(delivery_fee_cents = 0) as ok from public.products")).rows[0].ok && Boolean(await rejects(() =>
    db.query("update public.products set delivery_fee_cents = -1"))));
  check("a delivery country must be a two-letter code", Boolean(await rejects(() =>
    db.query(`insert into public.orders (business_id, subtotal_cents, total_cents, delivery_country) values ('${bizA}', 1, 1, 'England')`))));

  await as("authenticated", A, async () => {
    const rows = await db.query("select business_id, delivery_line1 from public.orders");
    check("owner A reads delivery details of own orders only", rows.rows.length === 4 && rows.rows.every((r) => r.business_id === bizA));
    check("owner A cannot create orders", Boolean(await rejects(() => db.query(order(bizA, "paid")))));
  });
  await as("anon", null, async () => {
    check("anon cannot read orders", Boolean(await rejects(() => db.query("select delivery_line1 from public.orders"))));
  });

  const down = readFileSync(new URL("../rollbacks/20261229120000_order_delivery_details.down.sql", import.meta.url), "utf8");
  const up = readFileSync(new URL("20261229120000_order_delivery_details.sql", migrationsDir), "utf8");
  await db.exec("begin");
  const downFailed = await rejects(() => db.exec(down));
  const upFailed = await rejects(() => db.exec(up));
  await db.exec("rollback");
  check("the order delivery details rollback runs and the migration reapplies after it", !downFailed && !upFailed, downFailed ?? upFailed ?? "");
}

console.log(failures ? `\n${failures} FAILED` : "\nall checks passed");
process.exit(failures ? 1 : 0);
