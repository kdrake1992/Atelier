import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';

export function useToggleFollow(viewerId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ targetId, follow }: { targetId: string; follow: boolean }) => {
      if (!viewerId) throw new Error('Not signed in');
      if (follow) {
        const { error } = await supabase
          .from('follows')
          .insert({ follower_id: viewerId, followee_id: targetId });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('follows')
          .delete()
          .eq('follower_id', viewerId)
          .eq('followee_id', targetId);
        if (error) throw error;
      }
    },
    // Refresh profile views (counts + follow state), follow lists, and the feed
    // (followers-only posts may become visible/hidden).
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['followList'] });
      queryClient.invalidateQueries({ queryKey: ['followCounts'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}
