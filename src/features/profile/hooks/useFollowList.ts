import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';

export type FollowTab = 'followers' | 'following';

export type FollowListItem = {
  id: string;
  username: string;
  display_name: string;
  avatar_path: string | null;
  viewer_follows: boolean;
};

export function useFollowList(profileId: string | undefined, tab: FollowTab) {
  return useQuery({
    queryKey: ['followList', profileId, tab],
    enabled: !!profileId,
    queryFn: async (): Promise<FollowListItem[]> => {
      const fn = tab === 'followers' ? 'followers_of' : 'following_of';
      const { data, error } = await supabase.rpc(fn, { p: profileId! });
      if (error) throw error;
      return (data ?? []) as FollowListItem[];
    },
  });
}
