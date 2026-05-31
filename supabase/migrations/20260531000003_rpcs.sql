-- ============================================================================
-- Milestone 1 RPCs.
-- ============================================================================

-- Finish onboarding atomically: profile fields + hobbies (with experience) +
-- board membership + privacy settings. The 18+ trigger and the tier hobby-limit
-- trigger still fire on the writes below, so the rules can't be bypassed.
create or replace function public.complete_onboarding(
  p_username        text,
  p_display_name    text,
  p_birthdate       date,
  p_gender          gender_t,
  p_gender_visible  boolean,
  p_area_id         bigint,
  p_hobbies         jsonb,          -- [{"hobby_id":1,"experience_level":3,"is_primary":true}, ...]
  p_who_can_message audience_t,
  p_show_in_search  boolean
) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); h jsonb;
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;

  update public.profiles set
    username           = p_username,
    display_name       = p_display_name,
    birthdate          = p_birthdate,
    gender             = p_gender,
    gender_visible     = coalesce(p_gender_visible, false),
    area_id            = p_area_id,
    onboarding_complete = true
  where id = me;

  -- Replace the hobby set (idempotent if the wizard is re-run).
  delete from public.profile_hobbies where profile_id = me;
  for h in select * from jsonb_array_elements(p_hobbies)
  loop
    insert into public.profile_hobbies (profile_id, hobby_id, experience_level, is_primary)
    values (
      me,
      (h->>'hobby_id')::bigint,
      (h->>'experience_level')::smallint,
      coalesce((h->>'is_primary')::boolean, false)
    );
    -- Auto-join the hobby's community board.
    insert into public.community_members (community_id, profile_id)
    select c.id, me from public.communities c where c.hobby_id = (h->>'hobby_id')::bigint
    on conflict do nothing;
  end loop;

  update public.user_settings set
    who_can_message = coalesce(p_who_can_message, who_can_message),
    show_in_search  = coalesce(p_show_in_search, show_in_search)
  where profile_id = me;
end $$;

grant execute on function public.complete_onboarding(
  text, text, date, gender_t, boolean, bigint, jsonb, audience_t, boolean
) to authenticated;

-- My conversation list for the Home inbox: the other participant's profile, the
-- last-message preview, and unread count, newest first. (Direct chats only for MVP.)
create or replace function public.my_conversations()
returns table (
  conversation_id      uuid,
  other_id             uuid,
  other_username       text,
  other_display_name   text,
  other_avatar_path    text,
  last_message_at      timestamptz,
  last_message_preview text,
  unread               int
) language sql stable security definer set search_path = public as $$
  select c.id,
         op.id, op.username::text, op.display_name, op.avatar_path,
         c.last_message_at, c.last_message_preview,
         coalesce(u.n, 0)
  from public.conversation_participants me
  join public.conversations c on c.id = me.conversation_id
  join public.conversation_participants opp
    on opp.conversation_id = c.id and opp.profile_id <> me.profile_id
  join public.profiles op on op.id = opp.profile_id
  left join (select * from public.unread_counts()) u on u.conversation_id = c.id
  where me.profile_id = auth.uid() and me.left_at is null
  order by c.last_message_at desc nulls last;
$$;

grant execute on function public.my_conversations() to authenticated;

-- Public follower / following counts (follows rows are otherwise only visible to
-- the two parties via RLS, so counts go through a definer function).
create or replace function public.profile_follow_counts(p uuid)
returns table(followers int, following int)
language sql stable security definer set search_path = public as $$
  select
    (select count(*)::int from public.follows where followee_id = p),
    (select count(*)::int from public.follows where follower_id = p);
$$;

grant execute on function public.profile_follow_counts(uuid) to authenticated;
