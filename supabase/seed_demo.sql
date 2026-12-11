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
