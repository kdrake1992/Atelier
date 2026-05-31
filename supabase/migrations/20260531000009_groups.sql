-- ============================================================================
-- Group chat. The schema is already group-ready (conversations.type='group',
-- N conversation_participants). This adds a create RPC and reworks the inbox
-- query so a group shows as ONE row (not one per other member).
-- ============================================================================

create or replace function public.create_group_conversation(p_title text, p_member_ids uuid[])
returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); v_conv uuid; m uuid;
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if coalesce(array_length(p_member_ids, 1), 0) < 1 then raise exception 'GROUP_NEEDS_MEMBERS'; end if;

  insert into public.conversations (type, title, created_by)
  values ('group', nullif(trim(p_title), ''), me)
  returning id into v_conv;

  insert into public.conversation_participants (conversation_id, profile_id, role)
  values (v_conv, me, 'admin');

  foreach m in array p_member_ids loop
    if m <> me
       and not public.is_blocked(me, m)
       and exists (select 1 from public.profiles where id = m and account_status = 'active') then
      insert into public.conversation_participants (conversation_id, profile_id)
      values (v_conv, m) on conflict do nothing;
    end if;
  end loop;

  return v_conv;
end $$;

grant execute on function public.create_group_conversation(text, uuid[]) to authenticated;

-- One row per conversation. For direct chats, surface the other participant; for
-- groups, surface the title + active member count. Also returns is_muted.
-- (Drop first: the return signature changed from migration 0003, and
-- CREATE OR REPLACE can't alter a function's return type.)
drop function if exists public.my_conversations();
create or replace function public.my_conversations()
returns table (
  conversation_id      uuid,
  type                 conversation_type_t,
  title                text,
  other_id             uuid,
  other_username       text,
  other_display_name   text,
  other_avatar_path    text,
  member_count         int,
  is_muted             boolean,
  last_message_at      timestamptz,
  last_message_preview text,
  unread               int
) language sql stable security definer set search_path = public as $$
  select c.id, c.type, c.title,
         od.id, od.username::text, od.display_name, od.avatar_path,
         (select count(*)::int from public.conversation_participants cp2
            where cp2.conversation_id = c.id and cp2.left_at is null),
         me.is_muted,
         c.last_message_at, c.last_message_preview,
         coalesce(u.n, 0)
  from public.conversation_participants me
  join public.conversations c on c.id = me.conversation_id
  left join lateral (
    select p.id, p.username, p.display_name, p.avatar_path
    from public.conversation_participants opp
    join public.profiles p on p.id = opp.profile_id
    where opp.conversation_id = c.id and opp.profile_id <> me.profile_id and c.type = 'direct'
    limit 1
  ) od on true
  left join (select * from public.unread_counts()) u on u.conversation_id = c.id
  where me.profile_id = auth.uid() and me.left_at is null
  order by c.last_message_at desc nulls last;
$$;

grant execute on function public.my_conversations() to authenticated;
