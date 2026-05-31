import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';

export function useAddTag(userId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (label: string) => {
      const { error } = await supabase.rpc('add_profile_tag', { p_label: label });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myProfile(userId) }),
  });
}

export function useRemoveTag(userId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (tagId: number) => {
      const uid = useSessionStore.getState().session?.user?.id;
      if (!uid) throw new Error('Not signed in');
      const { error } = await supabase
        .from('profile_tags')
        .delete()
        .eq('profile_id', uid)
        .eq('tag_id', tagId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myProfile(userId) }),
  });
}
