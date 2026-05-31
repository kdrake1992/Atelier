import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';
import type { Audience } from '@/lib/supabase/types';

export type UserSettings = {
  profile_visibility: Audience;
  who_can_message: Audience;
  who_can_follow: Audience;
  show_online: boolean;
  show_in_search: boolean;
  show_area: boolean;
};

const SELECT =
  'profile_visibility, who_can_message, who_can_follow, show_online, show_in_search, show_area';

export function useUserSettings(userId?: string) {
  return useQuery({
    queryKey: ['userSettings', userId],
    enabled: !!userId,
    queryFn: async (): Promise<UserSettings> => {
      const { data, error } = await supabase
        .from('user_settings')
        .select(SELECT)
        .eq('profile_id', userId!)
        .single();
      if (error) throw error;
      return data as UserSettings;
    },
  });
}

export function useUpdateSettings(userId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<UserSettings>) => {
      const { error } = await supabase
        .from('user_settings')
        .update(patch)
        .eq('profile_id', userId!);
      if (error) throw error;
    },
    // optimistic so toggles feel instant
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: ['userSettings', userId] });
      const prev = queryClient.getQueryData<UserSettings>(['userSettings', userId]);
      if (prev) queryClient.setQueryData(['userSettings', userId], { ...prev, ...patch });
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(['userSettings', userId], ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['userSettings', userId] }),
  });
}
