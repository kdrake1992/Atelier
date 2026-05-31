-- ============================================================================
-- Comment-count maintenance + Realtime publication for chat.
-- ============================================================================

-- Keep posts.comment_count in sync. SECURITY DEFINER so the counter update isn't
-- blocked by the posts UPDATE policy when a non-author comments.
create or replace function public.maintain_comment_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'INSERT') then
    update public.posts set comment_count = comment_count + 1 where id = new.post_id;
  elsif (tg_op = 'DELETE') then
    update public.posts set comment_count = greatest(comment_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end $$;

create trigger trg_comment_count
  after insert or delete on public.comments
  for each row execute function public.maintain_comment_count();

-- Realtime: deliver INSERTs (and later UPDATEs) on chat tables to subscribed clients.
-- RLS still applies to realtime, so clients only receive rows they may read.
alter table public.messages replica identity full;
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversations;
