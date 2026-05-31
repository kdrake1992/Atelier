-- ============================================================================
-- Per-hobby "seriousness" (1 = relaxed/casual ... 5 = very serious/competitive),
-- alongside experience_level. Searchable/filterable. Updates the onboarding,
-- add-hobby, and search RPCs to carry it.
-- ============================================================================
alter table public.profile_hobbies
  add column seriousness smallint check (seriousness is null or seriousness between 1 and 5);

-- complete_onboarding: read seriousness from each hobby entry
create or replace function public.complete_onboarding(
  p_username        text,
  p_display_name    text,
  p_birthdate       date,
  p_gender          gender_t,
  p_gender_visible  boolean,
  p_area_id         bigint,
  p_hobbies         jsonb,
  p_who_can_message audience_t,
  p_show_in_search  boolean
) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); h jsonb;
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;

  update public.profiles set
    username = p_username, display_name = p_display_name, birthdate = p_birthdate,
    gender = p_gender, gender_visible = coalesce(p_gender_visible, false),
    area_id = p_area_id, onboarding_complete = true
  where id = me;

  delete from public.profile_hobbies where profile_id = me;
  for h in select * from jsonb_array_elements(p_hobbies)
  loop
    insert into public.profile_hobbies (profile_id, hobby_id, experience_level, is_primary, seriousness)
    values (
      me,
      (h->>'hobby_id')::bigint,
      (h->>'experience_level')::smallint,
      coalesce((h->>'is_primary')::boolean, false),
      (h->>'seriousness')::smallint
    );
    insert into public.community_members (community_id, profile_id)
    select c.id, me from public.communities c where c.hobby_id = (h->>'hobby_id')::bigint
    on conflict do nothing;
  end loop;

  update public.user_settings set
    who_can_message = coalesce(p_who_can_message, who_can_message),
    show_in_search  = coalesce(p_show_in_search, show_in_search)
  where profile_id = me;
end $$;

-- add_hobby: add a seriousness arg (drop the 2-arg version first)
drop function if exists public.add_hobby(bigint, smallint);
create or replace function public.add_hobby(p_hobby_id bigint, p_experience smallint, p_seriousness smallint)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;
  insert into public.profile_hobbies (profile_id, hobby_id, experience_level, seriousness)
  values (me, p_hobby_id, p_experience, p_seriousness);
  insert into public.community_members (community_id, profile_id)
  select c.id, me from public.communities c where c.hobby_id = p_hobby_id
  on conflict do nothing;
end $$;
grant execute on function public.add_hobby(bigint, smallint, smallint) to authenticated;

-- search_users: add p_min_seriousness (drop old signature, recreate)
drop function if exists public.search_users(text, bigint, smallint, gender_t, bigint, int);
create or replace function public.search_users(
  p_query           text default null,
  p_hobby_id        bigint default null,
  p_min_experience  smallint default null,
  p_min_seriousness smallint default null,
  p_gender          gender_t default null,
  p_area_id         bigint default null,
  p_limit           int default 30
)
returns table(
  id uuid, username text, display_name text, avatar_path text,
  area_id bigint, area_label text, viewer_follows boolean
)
language sql stable security definer set search_path = public as $$
  select pr.id, pr.username::text, pr.display_name, pr.avatar_path,
         pr.area_id, ar.display_name,
         exists (select 1 from public.follows vf
                 where vf.follower_id = auth.uid() and vf.followee_id = pr.id)
  from public.profiles pr
  join public.user_settings us on us.profile_id = pr.id
  left join public.areas ar on ar.id = pr.area_id
  where pr.id <> auth.uid()
    and pr.account_status = 'active'
    and us.show_in_search = true
    and not public.is_blocked(auth.uid(), pr.id)
    and (p_query is null or p_query = ''
         or pr.username ilike '%' || p_query || '%'
         or pr.display_name ilike '%' || p_query || '%')
    and (p_hobby_id is null or exists (
          select 1 from public.profile_hobbies ph
          where ph.profile_id = pr.id and ph.hobby_id = p_hobby_id
            and (p_min_experience is null or ph.experience_level >= p_min_experience)
            and (p_min_seriousness is null or ph.seriousness >= p_min_seriousness)))
    and (p_gender is null or (pr.gender = p_gender and pr.gender_visible = true))
    and (p_area_id is null or pr.area_id = p_area_id)
  order by pr.display_name
  limit greatest(1, least(p_limit, 100));
$$;
grant execute on function public.search_users(text, bigint, smallint, smallint, gender_t, bigint, int) to authenticated;
