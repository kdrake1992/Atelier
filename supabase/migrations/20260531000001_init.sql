-- ============================================================================
-- Atelier — initial schema (Milestone 0)
-- Built "wide" up front so later milestones are policy/UI activation, not migrations.
-- Decisions baked in: 18+ only; OPEN messaging (blocks + who_can_message only, no
-- request/accept inbox); location is a coarse `areas` FK (never GPS); safety/privacy
-- enforced in Row-Level Security, not just the UI.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 0. Extensions & shared helpers
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";   -- gen_random_uuid()
create extension if not exists "citext";      -- case-insensitive username
create extension if not exists "pg_trgm";     -- fuzzy search

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- 1. Enums
-- ---------------------------------------------------------------------------
create type gender_t as enum ('female','male','non_binary','other','prefer_not_to_say');
create type account_status_t as enum ('active','disabled','suspended','deleted');
create type subscription_tier_t as enum ('free','plus','pro');
create type subscription_status_t as enum ('active','trialing','past_due','canceled','expired');
create type audience_t as enum ('everyone','followers','nobody');
create type report_target_t as enum ('user','post','message','comment');
create type report_status_t as enum ('open','reviewing','actioned','dismissed');
create type conversation_type_t as enum ('direct','group');
create type message_kind_t as enum ('text','image','system');
create type post_visibility_t as enum ('public','followers','community');
create type community_role_t as enum ('member','moderator','owner');

-- ---------------------------------------------------------------------------
-- 2. areas — curated gazetteer of GENERAL areas (no per-user GPS, ever)
-- ---------------------------------------------------------------------------
create table public.areas (
  id            bigint generated always as identity primary key,
  slug          text not null unique,                 -- 'seattle-wa-us'
  name          text not null,                         -- 'Seattle'
  admin1        text,                                  -- state/province
  country_code  char(2) not null,                      -- 'US'
  display_name  text not null,                         -- 'Seattle, Washington, US'
  region_label  text,                                  -- 'Pacific Northwest'
  metro_label   text,                                  -- 'Greater Seattle'
  -- Coarse city-level centroid, OPTIONAL, used only to sort "nearby areas".
  -- Never a user's real position — everyone in a city shares the same point.
  centroid_lat  double precision,
  centroid_lng  double precision,
  population    integer,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);
create index idx_areas_name_trgm on public.areas using gin (name gin_trgm_ops);
create index idx_areas_country on public.areas (country_code);

-- ---------------------------------------------------------------------------
-- 3. profiles — 1:1 with auth.users
-- ---------------------------------------------------------------------------
create table public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  username            citext not null unique check (username ~ '^[A-Za-z0-9_]{3,30}$'),
  display_name        text not null check (char_length(display_name) between 1 and 50),
  bio                 text check (char_length(bio) <= 500),
  avatar_path         text,                              -- Storage object path, not a URL
  gender              gender_t,
  gender_visible      boolean not null default false,    -- gender shown / filterable only if true
  birthdate           date,                              -- private; used only to enforce 18+
  area_id             bigint references public.areas(id) on delete set null,
  account_status      account_status_t not null default 'active',
  onboarding_complete boolean not null default false,
  tier                subscription_tier_t not null default 'free',
  is_paid             boolean generated always as (tier <> 'free') stored,
  last_seen_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index idx_profiles_area on public.profiles (area_id);
create index idx_profiles_status on public.profiles (account_status);
create index idx_profiles_display_trgm on public.profiles using gin (display_name gin_trgm_ops);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- Enforce 18+ whenever a birthdate is provided/changed.
create or replace function public.enforce_adult()
returns trigger language plpgsql as $$
begin
  if new.birthdate is not null
     and new.birthdate > (current_date - interval '18 years') then
    raise exception 'UNDER_18: Atelier requires users to be 18 or older'
      using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger trg_profiles_adult before insert or update of birthdate on public.profiles
  for each row execute function public.enforce_adult();

-- ---------------------------------------------------------------------------
-- 4. user_settings — privacy & preferences (1:1 with profile)
-- ---------------------------------------------------------------------------
create table public.user_settings (
  profile_id          uuid primary key references public.profiles(id) on delete cascade,
  profile_visibility  audience_t not null default 'everyone',
  who_can_message     audience_t not null default 'everyone',
  who_can_follow      audience_t not null default 'everyone',
  show_online         boolean not null default true,
  show_in_search      boolean not null default true,
  show_area           boolean not null default true,
  area_visibility     text not null default 'metro' check (area_visibility in ('region','metro','city','hidden')),
  email_notifications boolean not null default true,
  push_notifications  boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create trigger trg_user_settings_updated before update on public.user_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. hobbies (catalog) + profile_hobbies (experience 1-5, tier-capped)
-- ---------------------------------------------------------------------------
create table public.hobbies (
  id            bigint generated always as identity primary key,
  slug          text not null unique,
  display_name  text not null,
  category      text,
  description   text,
  icon_name     text,
  is_active     boolean not null default true,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now()
);
create index idx_hobbies_active on public.hobbies (is_active, sort_order);

create table public.profile_hobbies (
  profile_id        uuid   not null references public.profiles(id) on delete cascade,
  hobby_id          bigint not null references public.hobbies(id)  on delete restrict,
  experience_level  smallint not null check (experience_level between 1 and 5),
  is_primary        boolean not null default false,
  created_at        timestamptz not null default now(),
  primary key (profile_id, hobby_id)
);
create index idx_profile_hobbies_hobby on public.profile_hobbies (hobby_id);
create unique index uq_profile_primary_hobby
  on public.profile_hobbies (profile_id) where (is_primary);

create or replace function public.max_hobbies_for_tier(t subscription_tier_t)
returns int language sql immutable as $$
  select case t when 'free' then 2 when 'plus' then 10 when 'pro' then 25 end;
$$;

create or replace function public.enforce_hobby_limit()
returns trigger language plpgsql as $$
declare v_tier subscription_tier_t; v_count int; v_max int;
begin
  select tier into v_tier from public.profiles where id = new.profile_id;
  v_max := public.max_hobbies_for_tier(v_tier);
  select count(*) into v_count from public.profile_hobbies where profile_id = new.profile_id;
  if v_count >= v_max then
    raise exception 'HOBBY_LIMIT_REACHED: % tier allows at most % hobbies', v_tier, v_max
      using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger trg_enforce_hobby_limit before insert on public.profile_hobbies
  for each row execute function public.enforce_hobby_limit();

-- ---------------------------------------------------------------------------
-- 6. tags catalog + profile_tags (max 10 per profile)
-- ---------------------------------------------------------------------------
create table public.tags (
  id           bigint generated always as identity primary key,
  slug         citext not null unique,
  display_name text not null,
  usage_count  integer not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);
create index idx_tags_slug_trgm on public.tags using gin ((slug::text) gin_trgm_ops);

create table public.profile_tags (
  profile_id uuid   not null references public.profiles(id) on delete cascade,
  tag_id     bigint not null references public.tags(id)     on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, tag_id)
);
create index idx_profile_tags_tag on public.profile_tags (tag_id);

create or replace function public.enforce_tag_limit()
returns trigger language plpgsql as $$
declare v_count int;
begin
  select count(*) into v_count from public.profile_tags where profile_id = new.profile_id;
  if v_count >= 10 then
    raise exception 'TAG_LIMIT_REACHED: max 10 tags per profile'
      using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger trg_enforce_tag_limit before insert on public.profile_tags
  for each row execute function public.enforce_tag_limit();

-- ---------------------------------------------------------------------------
-- 7. communities (one board per hobby) + members + per-hobby terminology
-- ---------------------------------------------------------------------------
create table public.communities (
  id           bigint generated always as identity primary key,
  hobby_id     bigint not null references public.hobbies(id) on delete restrict,
  slug         text not null unique,
  name         text not null,
  description  text,
  area_id      bigint references public.areas(id) on delete set null,  -- null = global board
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index idx_communities_hobby on public.communities (hobby_id);
create trigger trg_communities_updated before update on public.communities
  for each row execute function public.set_updated_at();

create table public.community_members (
  community_id bigint not null references public.communities(id) on delete cascade,
  profile_id   uuid   not null references public.profiles(id)    on delete cascade,
  role         community_role_t not null default 'member',
  joined_at    timestamptz not null default now(),
  primary key (community_id, profile_id)
);
create index idx_community_members_profile on public.community_members (profile_id);

-- Navigable board sections (data-driven per community/hobby).
create table public.board_sections (
  id           bigint generated always as identity primary key,
  community_id bigint not null references public.communities(id) on delete cascade,
  slug         text not null,
  name         text not null,
  description  text,
  sort_order   integer not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  unique (community_id, slug)
);
create index idx_board_sections_community on public.board_sections (community_id, sort_order);

-- Per-hobby vocabulary: relabel generic concepts + drive filter facets. Data, not code.
create table public.hobby_terms (
  id           bigint generated always as identity primary key,
  hobby_id     bigint not null references public.hobbies(id) on delete cascade,
  term_key     text not null,            -- stable code: 'skill_unit','gear_word'...
  label        text not null,            -- shown to user: 'V-grade','rack'...
  facet_values jsonb,                    -- ordered options for filters, e.g. ["V0","V1",...]
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  unique (hobby_id, term_key)
);
create index idx_hobby_terms_hobby on public.hobby_terms (hobby_id);

-- ---------------------------------------------------------------------------
-- 8. posts (Home + board, one table) + comments + likes
-- ---------------------------------------------------------------------------
create table public.posts (
  id           uuid primary key default gen_random_uuid(),
  author_id    uuid not null references public.profiles(id) on delete cascade,
  community_id bigint references public.communities(id)   on delete cascade,   -- null = home post
  section_id   bigint references public.board_sections(id) on delete set null,
  hobby_id     bigint references public.hobbies(id)        on delete set null, -- denormalized for filters
  body         text check (char_length(body) <= 5000),
  image_paths  text[] not null default '{}',
  visibility   post_visibility_t not null default 'public',
  facets       jsonb not null default '{}',                                   -- per-hobby structured fields
  like_count    integer not null default 0,
  comment_count integer not null default 0,
  is_deleted   boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (body is not null or array_length(image_paths,1) >= 1),
  check (section_id is null or community_id is not null)
);
create index idx_posts_author on public.posts (author_id, created_at desc);
create index idx_posts_community on public.posts (community_id, created_at desc)
  where community_id is not null and is_deleted = false;
create index idx_posts_section on public.posts (section_id, created_at desc);
create index idx_posts_facets_gin on public.posts using gin (facets jsonb_path_ops);
create trigger trg_posts_updated before update on public.posts
  for each row execute function public.set_updated_at();

create table public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  author_id  uuid not null references public.profiles(id) on delete cascade,
  parent_id  uuid references public.comments(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 2000),
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_comments_post on public.comments (post_id, created_at);
create trigger trg_comments_updated before update on public.comments
  for each row execute function public.set_updated_at();

create table public.post_likes (
  post_id    uuid not null references public.posts(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, profile_id)
);

-- ---------------------------------------------------------------------------
-- 9. conversations + participants + messages (1:1 now, group-ready)
--    OPEN messaging: conversations are created 'accepted'; a request/accept
--    `status` flow is intentionally deferred to a later milestone.
-- ---------------------------------------------------------------------------
create table public.conversations (
  id              uuid primary key default gen_random_uuid(),
  type            conversation_type_t not null default 'direct',
  title           text,
  created_by      uuid references public.profiles(id) on delete set null,
  community_id    bigint references public.communities(id) on delete set null, -- later: hobby group chats
  dm_key          text,                                  -- 'uuidA:uuidB' for direct; null for group
  last_message_at timestamptz,
  last_message_preview text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index uq_direct_conversation on public.conversations (dm_key) where (type = 'direct');
create index idx_conversations_last_msg on public.conversations (last_message_at desc);
create trigger trg_conversations_updated before update on public.conversations
  for each row execute function public.set_updated_at();

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  profile_id      uuid not null references public.profiles(id)      on delete cascade,
  role            text not null default 'member',
  joined_at       timestamptz not null default now(),
  last_read_at    timestamptz not null default 'epoch',
  is_muted        boolean not null default false,
  left_at         timestamptz,
  primary key (conversation_id, profile_id)
);
create index idx_conv_participants_profile on public.conversation_participants (profile_id) where left_at is null;

create table public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id       uuid not null references public.profiles(id)      on delete set null,
  kind            message_kind_t not null default 'text',
  body            text check (char_length(body) <= 5000),
  image_path      text,
  client_msg_id   uuid not null,                          -- optimistic-send idempotency / de-dup
  is_deleted      boolean not null default false,
  created_at      timestamptz not null default now(),
  check (kind <> 'text' or body is not null),
  unique (conversation_id, client_msg_id)
);
create index idx_messages_conversation on public.messages (conversation_id, created_at desc, id desc);

-- Keep conversation denormalized fields fresh for the live Home list.
create or replace function public.maintain_last_message()
returns trigger language plpgsql as $$
begin
  update public.conversations set
    last_message_at = new.created_at,
    last_message_preview = left(coalesce(new.body, '[image]'), 140),
    updated_at = now()
  where id = new.conversation_id;
  return new;
end $$;
create trigger trg_messages_after_insert after insert on public.messages
  for each row execute function public.maintain_last_message();

-- ---------------------------------------------------------------------------
-- 10. follows, blocks, reports
-- ---------------------------------------------------------------------------
create table public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  followee_id uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
create index idx_follows_followee on public.follows (followee_id);

create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index idx_blocks_blocked on public.blocks (blocked_id);

create table public.reports (
  id           uuid primary key default gen_random_uuid(),
  reporter_id  uuid references public.profiles(id) on delete set null,
  target_type  report_target_t not null,
  target_id    uuid not null,
  reason       text not null,
  details      text,
  status       report_status_t not null default 'open',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index idx_reports_target on public.reports (target_type, target_id);
create index idx_reports_status on public.reports (status) where status = 'open';
create trigger trg_reports_updated before update on public.reports
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 11. subscriptions (paid tier ledger) + push tokens
-- ---------------------------------------------------------------------------
create table public.subscriptions (
  id                 uuid primary key default gen_random_uuid(),
  profile_id         uuid not null references public.profiles(id) on delete cascade,
  tier               subscription_tier_t not null,
  status             subscription_status_t not null,
  provider           text,                       -- 'stripe' | 'apple' | 'google'
  provider_sub_id    text,
  current_period_end timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create unique index uq_sub_provider on public.subscriptions (provider, provider_sub_id)
  where provider_sub_id is not null;
create index idx_subscriptions_profile on public.subscriptions (profile_id, status);
create trigger trg_subscriptions_updated before update on public.subscriptions
  for each row execute function public.set_updated_at();

create or replace function public.sync_profile_tier()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_tier subscription_tier_t;
begin
  select tier into v_tier from public.subscriptions
   where profile_id = new.profile_id and status in ('active','trialing')
   order by current_period_end desc nulls last limit 1;
  update public.profiles set tier = coalesce(v_tier,'free') where id = new.profile_id;
  return new;
end $$;
create trigger trg_sync_tier after insert or update on public.subscriptions
  for each row execute function public.sync_profile_tier();

create table public.push_tokens (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  token      text not null,
  platform   text not null check (platform in ('ios','android','web')),
  updated_at timestamptz not null default now(),
  primary key (profile_id, token)
);

-- ---------------------------------------------------------------------------
-- 12. auth.users -> profiles bootstrap (stub row + default settings on signup)
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    'user_' || left(replace(new.id::text, '-', ''), 12),  -- temp handle; set on create-profile
    coalesce(new.raw_user_meta_data->>'display_name', 'New member')
  );
  insert into public.user_settings (profile_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 13. Shared RLS helper functions (security definer = bypass RLS internally)
-- ---------------------------------------------------------------------------
create or replace function public.is_blocked(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  );
$$;

create or replace function public.passes_audience(owner uuid, viewer uuid, aud audience_t)
returns boolean language sql stable security definer set search_path = public as $$
  select case aud
    when 'everyone'  then true
    when 'nobody'    then false
    when 'followers' then exists (
       select 1 from public.follows
       where (follower_id = viewer and followee_id = owner)
          or (follower_id = owner  and followee_id = viewer))
  end;
$$;

create or replace function public.is_conv_participant(conv uuid, uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.conversation_participants
    where conversation_id = conv and profile_id = uid and left_at is null
  );
$$;

-- SECURITY DEFINER so membership checks in policies don't recurse into
-- community_members' own RLS (avoids 42P17 infinite recursion).
create or replace function public.is_community_member(c bigint, uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.community_members
    where community_id = c and profile_id = uid
  );
$$;

-- ---------------------------------------------------------------------------
-- 14. RPCs (writes that need safety checks go through these, not raw inserts)
-- ---------------------------------------------------------------------------

-- Open a (or reuse the existing) 1:1 conversation, honoring blocks + who_can_message.
create or replace function public.start_direct_conversation(other_profile_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  v_key text;
  v_conv uuid;
  v_aud audience_t;
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if me = other_profile_id then raise exception 'CANNOT_MESSAGE_SELF'; end if;
  if not exists (select 1 from public.profiles where id = other_profile_id and account_status = 'active') then
    raise exception 'RECIPIENT_UNAVAILABLE';
  end if;
  if public.is_blocked(me, other_profile_id) then raise exception 'BLOCKED'; end if;

  select who_can_message into v_aud from public.user_settings where profile_id = other_profile_id;
  if not public.passes_audience(other_profile_id, me, coalesce(v_aud, 'everyone')) then
    raise exception 'RECIPIENT_NOT_ACCEPTING_MESSAGES';
  end if;

  v_key := least(me::text, other_profile_id::text) || ':' || greatest(me::text, other_profile_id::text);

  select id into v_conv from public.conversations where type = 'direct' and dm_key = v_key;
  if v_conv is not null then return v_conv; end if;

  insert into public.conversations (type, created_by, dm_key)
  values ('direct', me, v_key) returning id into v_conv;
  insert into public.conversation_participants (conversation_id, profile_id) values (v_conv, me), (v_conv, other_profile_id);
  return v_conv;
end $$;

-- Send a message (membership + block check + idempotent on client_msg_id).
create or replace function public.send_message(p_conversation_id uuid, p_body text, p_client_msg_id uuid)
returns public.messages language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); v_msg public.messages;
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if not public.is_conv_participant(p_conversation_id, me) then raise exception 'NOT_A_PARTICIPANT'; end if;
  if exists (
    select 1 from public.conversation_participants cp
    where cp.conversation_id = p_conversation_id and cp.profile_id <> me
      and public.is_blocked(me, cp.profile_id)
  ) then raise exception 'BLOCKED'; end if;

  insert into public.messages (conversation_id, sender_id, body, client_msg_id)
  values (p_conversation_id, me, p_body, p_client_msg_id)
  on conflict (conversation_id, client_msg_id) do update set body = excluded.body
  returning * into v_msg;
  return v_msg;
end $$;

-- Mark a conversation read (drives unread badges).
create or replace function public.mark_read(p_conversation_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.conversation_participants
    set last_read_at = now()
  where conversation_id = p_conversation_id and profile_id = auth.uid();
end $$;

-- Per-conversation unread counts for the current user.
create or replace function public.unread_counts()
returns table(conversation_id uuid, n int)
language sql stable security definer set search_path = public as $$
  select m.conversation_id, count(*)::int
  from public.conversation_participants cp
  join public.messages m
    on m.conversation_id = cp.conversation_id
   and m.created_at > cp.last_read_at
   and m.sender_id <> cp.profile_id
   and m.is_deleted = false
  where cp.profile_id = auth.uid() and cp.left_at is null
  group by m.conversation_id;
$$;

-- ---------------------------------------------------------------------------
-- 15. Row-Level Security
-- ---------------------------------------------------------------------------
alter table public.areas                     enable row level security;
alter table public.profiles                   enable row level security;
alter table public.user_settings              enable row level security;
alter table public.hobbies                    enable row level security;
alter table public.profile_hobbies            enable row level security;
alter table public.tags                       enable row level security;
alter table public.profile_tags               enable row level security;
alter table public.communities                enable row level security;
alter table public.community_members          enable row level security;
alter table public.board_sections             enable row level security;
alter table public.hobby_terms                enable row level security;
alter table public.posts                       enable row level security;
alter table public.comments                    enable row level security;
alter table public.post_likes                  enable row level security;
alter table public.conversations               enable row level security;
alter table public.conversation_participants   enable row level security;
alter table public.messages                    enable row level security;
alter table public.follows                     enable row level security;
alter table public.blocks                      enable row level security;
alter table public.reports                     enable row level security;
alter table public.subscriptions               enable row level security;
alter table public.push_tokens                 enable row level security;

-- Catalog tables: public read, no client writes (seeded via service role).
create policy areas_read       on public.areas       for select using (is_active);
create policy hobbies_read     on public.hobbies     for select using (is_active);
create policy tags_read        on public.tags        for select using (is_active);
create policy communities_read on public.communities for select using (is_active);
create policy sections_read    on public.board_sections for select using (is_active);
create policy hobby_terms_read on public.hobby_terms for select using (true);

-- profiles
create policy profiles_select on public.profiles for select using (
  id = auth.uid()
  or (
    account_status = 'active'
    and not public.is_blocked(auth.uid(), id)
    and public.passes_audience(
          id, auth.uid(),
          coalesce((select profile_visibility from public.user_settings where profile_id = profiles.id), 'everyone'))
  )
);
create policy profiles_insert on public.profiles for insert with check (id = auth.uid());
create policy profiles_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- user_settings: owner only
create policy us_all on public.user_settings for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- profile_hobbies / profile_tags: read if you can read the profile; write only your own
create policy ph_select on public.profile_hobbies for select
  using (exists (select 1 from public.profiles p where p.id = profile_hobbies.profile_id));
create policy ph_write on public.profile_hobbies for all
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy pt_select on public.profile_tags for select
  using (exists (select 1 from public.profiles p where p.id = profile_tags.profile_id));
create policy pt_write on public.profile_tags for all
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- community membership: read members of communities you belong to; self join/leave
create policy cm_select on public.community_members for select
  using (public.is_community_member(community_id, auth.uid()));
create policy cm_join on public.community_members for insert with check (profile_id = auth.uid());
create policy cm_leave on public.community_members for delete using (profile_id = auth.uid());

-- posts
create policy posts_select on public.posts for select using (
  is_deleted = false
  and not public.is_blocked(auth.uid(), author_id)
  and (
    author_id = auth.uid()
    or visibility = 'public'
    or (visibility = 'community' and public.is_community_member(posts.community_id, auth.uid()))
    or (visibility = 'followers' and exists (
         select 1 from public.follows f
         where f.followee_id = posts.author_id and f.follower_id = auth.uid()))
  )
);
create policy posts_insert on public.posts for insert with check (
  author_id = auth.uid()
  and (community_id is null or public.is_community_member(posts.community_id, auth.uid()))
);
create policy posts_update on public.posts for update using (author_id = auth.uid()) with check (author_id = auth.uid());

-- comments
create policy comments_select on public.comments for select using (
  is_deleted = false
  and not public.is_blocked(auth.uid(), author_id)
  and exists (select 1 from public.posts p where p.id = comments.post_id)  -- post RLS gates visibility
);
create policy comments_insert on public.comments for insert with check (author_id = auth.uid());
create policy comments_update on public.comments for update using (author_id = auth.uid()) with check (author_id = auth.uid());

-- post_likes
create policy likes_select on public.post_likes for select using (true);
create policy likes_write  on public.post_likes for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- conversations / participants / messages
create policy conv_select on public.conversations for select using (public.is_conv_participant(id, auth.uid()));
create policy cp_select on public.conversation_participants for select using (public.is_conv_participant(conversation_id, auth.uid()));
create policy cp_update_self on public.conversation_participants for update
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy msg_select on public.messages for select using (public.is_conv_participant(conversation_id, auth.uid()));
create policy msg_insert on public.messages for insert with check (
  sender_id = auth.uid()
  and public.is_conv_participant(conversation_id, auth.uid())
  and not exists (
    select 1 from public.conversation_participants cp
    where cp.conversation_id = messages.conversation_id and cp.profile_id <> auth.uid()
      and public.is_blocked(auth.uid(), cp.profile_id))
);
create policy msg_update_self on public.messages for update using (sender_id = auth.uid()) with check (sender_id = auth.uid());

-- follows
create policy follows_select on public.follows for select using (follower_id = auth.uid() or followee_id = auth.uid());
create policy follows_insert on public.follows for insert with check (
  follower_id = auth.uid()
  and follower_id <> followee_id
  and not public.is_blocked(auth.uid(), followee_id)
  and exists (select 1 from public.profiles p where p.id = followee_id and p.account_status = 'active')
  and public.passes_audience(
        followee_id, auth.uid(),
        coalesce((select who_can_follow from public.user_settings where profile_id = followee_id), 'everyone'))
);
create policy follows_delete on public.follows for delete using (follower_id = auth.uid());

-- blocks / reports
create policy blocks_rw on public.blocks for all using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());
create policy reports_insert on public.reports for insert with check (reporter_id = auth.uid());
create policy reports_select_own on public.reports for select using (reporter_id = auth.uid());

-- subscriptions / push_tokens: owner reads/writes own (billing writes via service role)
create policy subs_select_own on public.subscriptions for select using (profile_id = auth.uid());
create policy push_tokens_rw on public.push_tokens for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 16. Grants for RPCs
-- ---------------------------------------------------------------------------
grant execute on function public.start_direct_conversation(uuid) to authenticated;
grant execute on function public.send_message(uuid, text, uuid) to authenticated;
grant execute on function public.mark_read(uuid) to authenticated;
grant execute on function public.unread_counts() to authenticated;
