-- ============================================================================
-- Paid tier (Atelier Plus). The hobby cap is already enforced by tier
-- (enforce_hobby_limit + max_hobbies_for_tier from migration 0001), and an active
-- subscription syncs profiles.tier (sync_profile_tier). This adds:
--   * dev_set_subscription — a DEV-ONLY billing stub. In production, replace with
--     RevenueCat/Stripe webhooks that write `subscriptions` via the service role;
--     this client-callable RPC must be removed before launch.
--   * add_hobby — add a hobby post-onboarding (the enforce_hobby_limit trigger caps
--     it by tier) and auto-join its board.
-- ============================================================================

create or replace function public.dev_set_subscription(p_tier subscription_tier_t)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;
  delete from public.subscriptions where profile_id = me;
  if p_tier <> 'free' then
    insert into public.subscriptions (profile_id, tier, status, provider, current_period_end)
    values (me, p_tier, 'active', 'dev', now() + interval '30 days');
  end if;
  -- sync_profile_tier fires on insert; also handle the downgrade-to-free path here
  update public.profiles set tier = p_tier where id = me;
end $$;

grant execute on function public.dev_set_subscription(subscription_tier_t) to authenticated;

create or replace function public.add_hobby(p_hobby_id bigint, p_experience smallint)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;
  -- enforce_hobby_limit trigger caps this by the user's tier
  insert into public.profile_hobbies (profile_id, hobby_id, experience_level)
  values (me, p_hobby_id, p_experience);
  insert into public.community_members (community_id, profile_id)
  select c.id, me from public.communities c where c.hobby_id = p_hobby_id
  on conflict do nothing;
end $$;

grant execute on function public.add_hobby(bigint, smallint) to authenticated;
