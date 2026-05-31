-- ============================================================================
-- People search. SECURITY DEFINER because it must honor each target's
-- show_in_search flag (user_settings is owner-only under RLS) and exclude blocked
-- users. Gender is only matched/usable when the target made it visible.
-- ============================================================================
create or replace function public.search_users(
  p_query          text default null,
  p_hobby_id       bigint default null,
  p_min_experience smallint default null,
  p_gender         gender_t default null,
  p_area_id        bigint default null,
  p_limit          int default 30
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
            and (p_min_experience is null or ph.experience_level >= p_min_experience)))
    and (p_gender is null or (pr.gender = p_gender and pr.gender_visible = true))
    and (p_area_id is null or pr.area_id = p_area_id)
  order by pr.display_name
  limit greatest(1, least(p_limit, 100));
$$;

grant execute on function public.search_users(text, bigint, smallint, gender_t, bigint, int) to authenticated;
