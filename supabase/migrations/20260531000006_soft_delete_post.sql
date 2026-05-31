-- ============================================================================
-- Soft-delete a post. A plain UPDATE can't set is_deleted = true because the
-- posts_select policy (is_deleted = false) is applied to the post-update row and
-- rejects it. So go through a SECURITY DEFINER RPC that checks ownership and
-- bypasses RLS (same pattern as send_message / start_direct_conversation).
-- ============================================================================
create or replace function public.soft_delete_post(p_post_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.posts set is_deleted = true
  where id = p_post_id and author_id = auth.uid();
  if not found then
    raise exception 'NOT_FOUND_OR_NOT_OWNER';
  end if;
end $$;

grant execute on function public.soft_delete_post(uuid) to authenticated;
