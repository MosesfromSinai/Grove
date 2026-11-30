-- Business tags (halal, vegetarian, vegan) for the student map filters. Owners set them in the
-- dashboard; supabase/seed.sql tags the demo businesses only. Real businesses start with none.
alter table public.businesses
  add column tags text[] not null default '{}'
  constraint businesses_tags_allowed check (tags <@ array['halal', 'vegetarian', 'vegan']::text[]);

-- Column grants list every readable or editable column by name (see 20261026220000).
-- Updates stay owner-only through the existing businesses_update_owner policy.
grant select (tags) on public.businesses to anon, authenticated;
grant update (tags) on public.businesses to authenticated;

-- deals_nearby returns each spot's tags. Body below is the current definition from a fresh
-- db reset (pg_get_functiondef), with b.tags added to the nearby CTE and the result.
alter type public.nearby_deal_card add attribute tags text[];
