import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';
import type { BoardPost } from '../types';

// posts -> profiles has two FK paths (author + post_likes), so disambiguate the embed.
const POST_SELECT =
  'id, body, image_paths, created_at, comment_count, section_id, author:profiles!posts_author_id_fkey(id, username, display_name, avatar_path), section:board_sections(name)';

export function useBoardPosts(communityId?: number, sectionId?: number | null, search?: string) {
  const term = (search ?? '').trim();
  return useQuery({
    queryKey: ['boardPosts', communityId, sectionId ?? 'all', term],
    enabled: !!communityId,
    queryFn: async (): Promise<BoardPost[]> => {
      let q = supabase
        .from('posts')
        .select(POST_SELECT)
        .eq('community_id', communityId!)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(50);
      if (sectionId) q = q.eq('section_id', sectionId);
      if (term.length) q = q.ilike('body', `%${term}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data as unknown as BoardPost[];
    },
  });
}

export function usePost(postId?: string) {
  return useQuery({
    queryKey: ['post', postId],
    enabled: !!postId,
    queryFn: async (): Promise<BoardPost> => {
      const { data, error } = await supabase
        .from('posts')
        .select(POST_SELECT)
        .eq('id', postId!)
        .single();
      if (error) throw error;
      return data as unknown as BoardPost;
    },
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      communityId: number;
      sectionId: number | null;
      hobbyId: number;
      body: string;
    }): Promise<string> => {
      const uid = useSessionStore.getState().session?.user?.id;
      if (!uid) throw new Error('Not signed in');
      const { data, error } = await supabase
        .from('posts')
        .insert({
          author_id: uid,
          community_id: input.communityId,
          section_id: input.sectionId,
          hobby_id: input.hobbyId,
          body: input.body,
          visibility: 'community',
        })
        .select('id')
        .single();
      if (error) throw error;
      return data.id as string;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['boardPosts'] }),
  });
}
