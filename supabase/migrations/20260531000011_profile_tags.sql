-- ============================================================================
-- Add a hobby tag to my profile. Tags are a shared catalog (client-read-only),
-- so adding a user-supplied tag must find-or-create the catalog row server-side.
-- The 10-tag cap is enforced here and by the profile_tags insert trigger.
-- Removing a tag is a plain DELETE (profile_tags has an owner write policy).
-- ============================================================================
create or replace function public.add_profile_tag(p_label text)
returns void language plpgsql security definer set search_path = public as $$
declare
  me    uuid := auth.uid();
  v_slug citext;
  v_tag bigint;
  v_count int;
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;
  v_slug := lower(regexp_replace(trim(p_label), '\s+', '-', 'g'));
  if v_slug = '' or length(v_slug::text) > 40 then raise exception 'INVALID_TAG'; end if;

  select count(*) into v_count from public.profile_tags where profile_id = me;
  if v_count >= 10 then raise exception 'TAG_LIMIT_REACHED'; end if;

  select id into v_tag from public.tags where slug = v_slug;
  if v_tag is null then
    insert into public.tags (slug, display_name) values (v_slug, trim(p_label)) returning id into v_tag;
  end if;

  insert into public.profile_tags (profile_id, tag_id) values (me, v_tag) on conflict do nothing;
  update public.tags set usage_count = usage_count + 1 where id = v_tag;
end $$;

grant execute on function public.add_profile_tag(text) to authenticated;
