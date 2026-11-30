-- Business tags (20261130000000): allowed values only, readable by everyone, returned by
-- deals_nearby, and editable only by the business's owner.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select no_plan();

select is((select tags from businesses where qr_slug = 'saffron-street-halal'), array['halal'], 'seed tags demo businesses');
select is((select tags from businesses where qr_slug = 'orange-peel-tacos'), '{}'::text[], 'untagged businesses default to an empty array');
select throws_ok($$update businesses set tags = array['keto'] where qr_slug = 'verde-bowl'$$, '23514', null, 'only halal, vegetarian and vegan are allowed');
select ok(exists (select 1 from deals_nearby(33.9737, -117.3281, 3000) where 'vegan' = any(tags)), 'deals_nearby returns tags');

set local role anon;
select ok((select count(*) from businesses where tags <> '{}') > 0, 'anon can read tags');
select throws_ok($$update businesses set tags = '{}'$$, '42501', null, 'anon cannot update tags');
reset role;

-- Orange Peel's owner can tag Orange Peel but not Verde Bowl.
select set_config('request.jwt.claims', json_build_object('sub', (select owner_id from businesses where qr_slug = 'orange-peel-tacos'), 'role', 'authenticated')::text, true);
set local role authenticated;
update businesses set tags = array['halal'] where qr_slug = 'orange-peel-tacos';
update businesses set tags = array['halal'] where qr_slug = 'verde-bowl';
reset role;
select is((select tags from businesses where qr_slug = 'orange-peel-tacos'), array['halal'], 'owners update their own tags');
select is((select tags from businesses where qr_slug = 'verde-bowl'), array['vegetarian', 'vegan'], 'owners cannot tag another business');

select * from finish();
rollback;
