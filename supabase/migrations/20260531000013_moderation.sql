-- ============================================================================
-- Moderation helpers. Reports and blocks are inserted directly by clients
-- (reports_insert / blocks_rw policies). But once you block someone, the
-- profiles_select policy hides their profile from you — so listing your blocked
-- users (to unblock) needs a SECURITY DEFINER function.
-- ============================================================================
create or replace function public.list_blocked()
returns table(id uuid, username text, display_name text, avatar_path text)
language sql stable security definer set search_path = public as $$
  select p.id, p.username::text, p.display_name, p.avatar_path
  from public.blocks b
  join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = auth.uid()
  order by b.created_at desc;
$$;

grant execute on function public.list_blocked() to authenticated;
