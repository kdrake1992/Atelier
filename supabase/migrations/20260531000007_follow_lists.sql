-- ============================================================================
-- Follower / following lists. follows rows are only visible to the two parties
-- via RLS, so listing another profile's connections goes through SECURITY DEFINER
-- functions. Both exclude blocked + inactive accounts and report whether the
-- current viewer already follows each listed user (for the inline button).
-- ============================================================================
create or replace function public.followers_of(p uuid)
returns table(id uuid, username text, display_name text, avatar_path text, viewer_follows boolean)
language sql stable security definer set search_path = public as $$
  select pr.id, pr.username::text, pr.display_name, pr.avatar_path,
         exists (select 1 from public.follows vf
                 where vf.follower_id = auth.uid() and vf.followee_id = pr.id)
  from public.follows f
  join public.profiles pr on pr.id = f.follower_id
  where f.followee_id = p
    and pr.account_status = 'active'
    and not public.is_blocked(auth.uid(), pr.id)
  order by f.created_at desc;
$$;

create or replace function public.following_of(p uuid)
returns table(id uuid, username text, display_name text, avatar_path text, viewer_follows boolean)
language sql stable security definer set search_path = public as $$
  select pr.id, pr.username::text, pr.display_name, pr.avatar_path,
         exists (select 1 from public.follows vf
                 where vf.follower_id = auth.uid() and vf.followee_id = pr.id)
  from public.follows f
  join public.profiles pr on pr.id = f.followee_id
  where f.follower_id = p
    and pr.account_status = 'active'
    and not public.is_blocked(auth.uid(), pr.id)
  order by f.created_at desc;
$$;

grant execute on function public.followers_of(uuid) to authenticated;
grant execute on function public.following_of(uuid) to authenticated;
