import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';
import type { BoardComment } from '../types';

export function useComments(postId?: string) {
  return useQuery({
    queryKey: ['comments', postId],
    enabled: !!postId,
    queryFn: async (): Promise<BoardComment[]> => {
      const { data, error } = await supabase
        .from('comments')
        .select(
          'id, body, created_at, author:profiles!comments_author_id_fkey(id, username, display_name, avatar_path)',
        )
        .eq('post_id', postId!)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as unknown as BoardComment[];
    },
  });
}

export function useCreateComment(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: string) => {
      const uid = useSessionStore.getState().session?.user?.id;
      if (!uid) throw new Error('Not signed in');
      const { error } = await supabase
        .from('comments')
        .insert({ post_id: postId, author_id: uid, body });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
      queryClient.invalidateQueries({ queryKey: ['boardPosts'] });
    },
  });
}
