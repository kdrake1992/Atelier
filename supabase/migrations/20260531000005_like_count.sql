-- ============================================================================
-- Keep posts.like_count in sync with post_likes (mirrors the comment counter).
-- ============================================================================
-- SECURITY DEFINER so the counter update isn't blocked by the posts UPDATE policy
-- (the liker is usually not the post's author).
create or replace function public.maintain_like_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'INSERT') then
    update public.posts set like_count = like_count + 1 where id = new.post_id;
  elsif (tg_op = 'DELETE') then
    update public.posts set like_count = greatest(like_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end $$;

create trigger trg_like_count
  after insert or delete on public.post_likes
  for each row execute function public.maintain_like_count();
