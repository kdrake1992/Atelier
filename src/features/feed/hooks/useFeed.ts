import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';
import type { FeedPost } from '../types';

// Home posts (community_id is null). RLS returns public posts, followers-only posts
// from people I follow, and my own — so the feed is already visibility-correct.
const FEED_SELECT =
  'id, body, image_paths, created_at, comment_count, like_count, author:profiles!posts_author_id_fkey(id, username, display_name, avatar_path)';

export function useFeed() {
  const me = useSessionStore((s) => s.session?.user?.id);
  return useQuery({
    queryKey: ['feed'],
    queryFn: async (): Promise<FeedPost[]> => {
      const { data, error } = await supabase
        .from('posts')
        .select(FEED_SELECT)
        .is('community_id', null)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      const posts = (data ?? []) as unknown as FeedPost[];

      let likedIds = new Set<string>();
      if (me && posts.length) {
        const { data: likes } = await supabase
          .from('post_likes')
          .select('post_id')
          .eq('profile_id', me)
          .in(
            'post_id',
            posts.map((p) => p.id),
          );
        likedIds = new Set((likes ?? []).map((l) => l.post_id as string));
      }
      return posts.map((p) => ({ ...p, liked_by_me: likedIds.has(p.id) }));
    },
  });
}
