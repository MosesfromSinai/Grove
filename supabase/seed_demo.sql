-- Demo data only. Not real customers.
-- Michalis Sandwich Shop for the demo: one expired lunch deal, one claimed NSU club night, and
-- ~50 verified visits from fake students over the last 14 days. Run after seed.sql. It clears its
-- own rows first (fixed ids, prefix 1 instead of seed.sql's 0) and times are relative to now(),
-- so re-run it shortly before a demo. It never touches seed.sql rows or real accounts, except
-- that mosesavila9@gmail.com becomes this business's only owner.

begin;

-- Clear previous demo rows. Redemptions don't cascade, so they go first.
delete from public.redemptions where business_id = 'b1000000-0000-4000-8000-000000000001';
delete from public.club_nights where business_id = 'b1000000-0000-4000-8000-000000000001';
delete from public.deals where business_id = 'b1000000-0000-4000-8000-000000000001';
delete from public.businesses where id = 'b1000000-0000-4000-8000-000000000001';
delete from public.profiles where id::text like 'a1000000-0000-4000-8000-%';
delete from auth.users where id::text like 'a1000000-0000-4000-8000-%';

-- The dashboard shows one business per account (MULTIPLE_BUSINESSES), so stop if the owner
-- already belongs to another one.
do $$
begin
  if exists (select 1 from public.business_members where email = 'mosesavila9@gmail.com') then
    raise exception 'mosesavila9@gmail.com already belongs to another business; remove that membership first. Nothing was changed.';
  end if;
end $$;

-- A placeholder owner_id only if that Gmail account has never signed in (owner_id must be a
-- profile). Access comes from business_members, which the sign-in trigger links by email.
insert into auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change_token_new, email_change, created_at, updated_at)
select 'a1000000-0000-4000-8000-000000000000', '00000000-0000-0000-0000-000000000000', 'authenticated',
  'authenticated', 'owner@michalis.example', '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Michalis placeholder owner"}', '', '', '', '', now(), now()
where not exists (select 1 from public.profiles where email = 'mosesavila9@gmail.com');
update public.profiles set role = 'business' where id = 'a1000000-0000-4000-8000-000000000000';

create temporary table demo_owner on commit drop as
select coalesce((select id from public.profiles where email = 'mosesavila9@gmail.com'),
  'a1000000-0000-4000-8000-000000000000'::uuid) as id,
  exists (select 1 from public.profiles where email = 'mosesavila9@gmail.com') as signed_in;

-- An existing Gmail profile becomes a business account (the trigger only sets role on first sign-in).
update public.profiles set role = 'business' where email = 'mosesavila9@gmail.com';

-- About 0.5 mi west of the campus center; open 9 AM to 9 PM every day; sticker mode.
insert into public.businesses (id, owner_id, name, campus_id, location, address, hours, qr_slug, redemption_mode, is_truck)
select 'b1000000-0000-4000-8000-000000000001', o.id, 'Michalis Sandwich Shop', k.id,
  extensions.st_setsrid(extensions.st_makepoint(-117.3365, 33.9755), 4326)::extensions.geography,
  '1250 University Ave, Riverside, CA 92507',
  (select jsonb_object_agg(day, '[["09:00", "21:00"]]'::jsonb)
   from unnest(array['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) day),
  'michalis-sandwich-shop', 'sticker', false
from demo_owner o, public.campuses k where k.email_domain = 'ucr.edu';

-- The only member. user_id stays null until that Gmail account signs in for the first time.
insert into public.business_members (business_id, user_id, email, role)
select 'b1000000-0000-4000-8000-000000000001', case when signed_in then id end, 'mosesavila9@gmail.com', 'owner'
from demo_owner;

-- 25 fake verified students (no passwords; they can't sign in).
insert into auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change_token_new, email_change, created_at, updated_at)
select ('a1000000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid,
  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  'demo.student' || lpad(n::text, 2, '0') || '@example.com', '{"provider": "email", "providers": ["email"]}',
  jsonb_build_object('full_name', 'Demo Student ' || lpad(n::text, 2, '0')), '', '', '', '',
  now() - interval '30 days', now() - interval '30 days'
from generate_series(1, 25) n;

-- The sign-in trigger made student profiles; mark them verified at UC Riverside.
update public.profiles p
set verified_student = true, campus_id = k.id
from public.campuses k
where k.email_domain = 'ucr.edu' and p.id::text like 'a1000000-0000-4000-8000-0000000000%'
  and p.id <> 'a1000000-0000-4000-8000-000000000000';

-- History only: an expired public lunch deal, and last week's NSU club night with its link-only deal.
insert into public.deals (id, business_id, title, description, discount_type, discount_value, students_only,
  starts_at, ends_at, visibility, created_at)
values ('d1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000001', '$1 off Lunch Combo',
  '$1 off any sandwich combo with chips and a drink. One per student per day.', 'amount_off', 1, true,
  now() - interval '14 days', now() - interval '15 minutes', 'public', now() - interval '15 days');

create temporary table demo_night on commit drop as
select (now() at time zone 'America/Los_Angeles')::date - 7 as night_date;

insert into public.deals (id, business_id, title, description, students_only, starts_at, ends_at, visibility, created_at)
select 'd1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000001', 'NSU night',
  '15% back to your club (to NSU).', true,
  (night_date + time '18:00') at time zone 'America/Los_Angeles',
  (night_date + time '21:00') at time zone 'America/Los_Angeles', 'link_only',
  (night_date - 3 + time '15:20') at time zone 'America/Los_Angeles'
from demo_night;

insert into public.club_nights (id, business_id, night_date, start_time, end_time, giveback,
  claimed_club_name, claimed_by, claimed_at, deal_id, created_at)
select 'e1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000001', night_date,
  '18:00', '21:00', '15% back to your club', 'NSU', 'a1000000-0000-4000-8000-000000000001',
  (night_date - 3 + time '15:20') at time zone 'America/Los_Angeles', 'd1000000-0000-4000-8000-000000000002',
  (night_date - 5 + time '10:00') at time zone 'America/Los_Angeles'
from demo_night;

-- 36 lunch combo visits over the last 13 days: mostly 11 AM-1 PM campus time, a few evenings.
-- Students rotate so no one redeems the same deal twice on one campus date.
insert into public.redemptions (deal_id, business_id, student_id, redeemed_at, redeemed_on, method, student_location)
select 'd1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000001',
  ('a1000000-0000-4000-8000-0000000000' || lpad((1 + (d * 7 + k) % 25)::text, 2, '0'))::uuid,
  at_time, (at_time at time zone 'America/Los_Angeles')::date,
  case when k = 4 then 'pin' else 'sticker' end,
  case when k = 4 then null else extensions.st_setsrid(extensions.st_makepoint(-117.3365 + k * 0.0001, 33.9756), 4326)::extensions.geography end
from generate_series(1, 13) d
cross join lateral generate_series(1, (array[3, 2, 4, 3, 2, 3, 2, 3, 4, 2, 3, 2, 3])[d]) k
cross join lateral (select (((now() at time zone 'America/Los_Angeles')::date - d)
  + (array['11:10', '12:05', '12:40', '11:35', '12:20', '18:45', '11:50', '12:55', '10:40', '12:15',
           '11:25', '14:30', '12:35', '19:20'])[1 + (d * 3 + k) % 14]::time) at time zone 'America/Los_Angeles' as at_time) t;

-- 6 visits today (campus date), the latest few just before the deal ended 15 minutes ago.
-- If the seed runs just after midnight they bunch up right after midnight instead.
insert into public.redemptions (deal_id, business_id, student_id, redeemed_at, redeemed_on, method, student_location)
select 'd1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000001',
  ('a1000000-0000-4000-8000-0000000000' || lpad((1 + k * 4 % 25)::text, 2, '0'))::uuid,
  at_time, (at_time at time zone 'America/Los_Angeles')::date, 'sticker',
  extensions.st_setsrid(extensions.st_makepoint(-117.3364, 33.9755 + k * 0.0001), 4326)::extensions.geography
from generate_series(1, 6) k
cross join lateral (select greatest(now() - interval '16 minutes' - (array[1, 4, 9, 40, 85, 130])[k] * interval '1 minute',
  ((now() at time zone 'America/Los_Angeles')::date + time '00:00') at time zone 'America/Los_Angeles' + k * interval '1 minute') as at_time) t;

-- 8 NSU members during the club night window (6-9 PM campus time).
insert into public.redemptions (deal_id, business_id, student_id, redeemed_at, redeemed_on, method, student_location)
select 'd1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000001',
  ('a1000000-0000-4000-8000-0000000000' || lpad((9 + k)::text, 2, '0'))::uuid,
  at_time, night_date, 'sticker',
  extensions.st_setsrid(extensions.st_makepoint(-117.3366, 33.9754 + k * 0.0001), 4326)::extensions.geography
from demo_night, generate_series(1, 8) k
cross join lateral (select (night_date + time '18:05' + k * interval '19 minutes') at time zone 'America/Los_Angeles' as at_time) t;

commit;
