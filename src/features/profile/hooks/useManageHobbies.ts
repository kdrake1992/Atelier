import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';

export function useAddHobby(userId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      hobbyId,
      experience,
      seriousness,
    }: {
      hobbyId: number;
      experience: number;
      seriousness: number;
    }) => {
      const { error } = await supabase.rpc('add_hobby', {
        p_hobby_id: hobbyId,
        p_experience: experience,
        p_seriousness: seriousness,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myProfile(userId) }),
  });
}

export function useRemoveHobby(userId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (hobbyId: number) => {
      const uid = useSessionStore.getState().session?.user?.id;
      if (!uid) throw new Error('Not signed in');
      const { data: comms } = await supabase
        .from('communities')
        .select('id')
        .eq('hobby_id', hobbyId);
      const ids = (comms ?? []).map((c) => c.id);
      if (ids.length) {
        await supabase
          .from('community_members')
          .delete()
          .eq('profile_id', uid)
          .in('community_id', ids);
      }
      const { error } = await supabase
        .from('profile_hobbies')
        .delete()
        .eq('profile_id', uid)
        .eq('hobby_id', hobbyId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myProfile(userId) }),
  });
}
