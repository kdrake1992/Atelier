import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';

export type ReportTarget = 'user' | 'post' | 'message' | 'comment';
export type BlockedUser = {
  id: string;
  username: string;
  display_name: string;
  avatar_path: string | null;
};

export function useReport() {
  return useMutation({
    mutationFn: async (input: {
      targetType: ReportTarget;
      targetId: string;
      reason: string;
      details?: string;
    }) => {
      const uid = useSessionStore.getState().session?.user?.id;
      if (!uid) throw new Error('Not signed in');
      const { error } = await supabase.from('reports').insert({
        reporter_id: uid,
        target_type: input.targetType,
        target_id: input.targetId,
        reason: input.reason,
        details: input.details || null,
      });
      if (error) throw error;
    },
  });
}

export function useToggleBlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ targetId, block }: { targetId: string; block: boolean }) => {
      const uid = useSessionStore.getState().session?.user?.id;
      if (!uid) throw new Error('Not signed in');
      if (block) {
        const { error } = await supabase.from('blocks').insert({ blocker_id: uid, blocked_id: targetId });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('blocks')
          .delete()
          .eq('blocker_id', uid)
          .eq('blocked_id', targetId);
        if (error) throw error;
      }
    },
    // Blocking changes visibility everywhere — refresh the affected caches.
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blocked'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['userSearch'] });
    },
  });
}

export function useBlockedUsers() {
  return useQuery({
    queryKey: ['blocked'],
    queryFn: async (): Promise<BlockedUser[]> => {
      const { data, error } = await supabase.rpc('list_blocked');
      if (error) throw error;
      return (data ?? []) as BlockedUser[];
    },
  });
}
