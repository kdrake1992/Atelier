import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';
import { uploadImage } from '@/lib/supabase/storage';
import { compressImage } from '@/utils/image';
import { useSessionStore } from '@/stores/session';
import type { FeedPost, PostVisibility } from '../types';

export function useCreateFeedPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      body: string;
      imageUri?: string | null;
      visibility: PostVisibility;
      hobbyId?: number | null;
    }) => {
      const uid = useSessionStore.getState().session?.user?.id;
      if (!uid) throw new Error('Not signed in');

      let image_paths: string[] = [];
      if (input.imageUri) {
        const path = `${uid}/post_${Date.now()}.jpg`;
        const uri = await compressImage(input.imageUri, 1080);
        await uploadImage('post-images', path, uri, 'image/jpeg');
        image_paths = [path];
      }
      const { error } = await supabase.from('posts').insert({
        author_id: uid,
        community_id: null,
        section_id: null,
        hobby_id: input.hobbyId ?? null,
        body: input.body.trim() || null,
        image_paths,
        visibility: input.visibility,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['feed'] }),
  });
}

export function useToggleLike() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ postId, like }: { postId: string; like: boolean }) => {
      const uid = useSessionStore.getState().session?.user?.id;
      if (!uid) throw new Error('Not signed in');
      if (like) {
        const { error } = await supabase
          .from('post_likes')
          .insert({ post_id: postId, profile_id: uid });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('profile_id', uid);
        if (error) throw error;
      }
    },
    // Optimistic toggle on the cached feed.
    onMutate: async ({ postId, like }) => {
      await queryClient.cancelQueries({ queryKey: ['feed'] });
      const prev = queryClient.getQueryData<FeedPost[]>(['feed']);
      queryClient.setQueryData<FeedPost[]>(['feed'], (old = []) =>
        old.map((p) =>
          p.id === postId
            ? { ...p, liked_by_me: like, like_count: Math.max(0, p.like_count + (like ? 1 : -1)) }
            : p,
        ),
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(['feed'], ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['feed'] }),
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string) => {
      // Soft-delete via RPC — a plain UPDATE is blocked by the posts_select policy
      // (is_deleted=false) being applied to the post-update row.
      const { error } = await supabase.rpc('soft_delete_post', { p_post_id: postId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['boardPosts'] });
    },
  });
}
