-- ============================================================================
-- Leave a conversation. Setting left_at via a plain UPDATE is blocked because the
-- cp_select policy (is_conv_participant, which requires left_at is null) is applied
-- to the post-update row. So leave through a SECURITY DEFINER RPC.
-- (Mute toggles is_muted, which keeps left_at null, so it's fine as a plain update.)
-- ============================================================================
create or replace function public.leave_conversation(p_conversation_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.conversation_participants set left_at = now()
  where conversation_id = p_conversation_id and profile_id = auth.uid();
end $$;

grant execute on function public.leave_conversation(uuid) to authenticated;
