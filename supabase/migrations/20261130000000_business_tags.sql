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

create or replace function public.deals_nearby(lat double precision, lng double precision, radius_m integer, open_now boolean DEFAULT false, has_deals boolean DEFAULT false)
 RETURNS SETOF nearby_deal_card
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare origin extensions.geography;
begin
  if lat is null or not (lat between -90 and 90)
    or lng is null or not (lng between -180 and 180)
    or radius_m is null or radius_m < 1 or radius_m > 50000 then
    raise exception 'Invalid coordinates or radius (1–50000 metres)' using errcode = '22023';
  end if;
  origin := extensions.st_setsrid(extensions.st_makepoint(lng, lat), 4326)::extensions.geography;
  return query
  with nearby as (
    select b.id, b.name, b.logo_url, b.is_truck, b.lat, b.lng, b.tags, c.timezone,
      round(extensions.st_distance(b.location, origin))::int as metres,
      public.business_is_open(b.hours, c.timezone) as is_open
    from public.businesses b join public.campuses c on c.id = b.campus_id
    where extensions.st_dwithin(b.location, origin, radius_m)
  )
  select b.id, b.name, b.logo_url, b.is_truck, b.lat, b.lng, b.metres, b.is_open,
    d.id is not null, d.id, d.title, d.discount_type, d.discount_value, d.ends_at,
    case when d.id is null then null
      when d.active_days is null then d.ends_at
      else least(d.ends_at, ((now() at time zone b.timezone)::date + d.daily_end) at time zone b.timezone) end,
    d.students_only, d.photo_url, b.tags
  from nearby b left join public.deals d
    on d.business_id = b.id and d.visibility = 'public' and public.deal_status(d) = 'live'
  where (not deals_nearby.open_now or b.is_open) and (not deals_nearby.has_deals or d.id is not null)
  order by b.metres, b.id, d.id;
end;
$function$;
