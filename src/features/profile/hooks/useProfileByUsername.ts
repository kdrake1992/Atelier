import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';
import type { FullProfile } from './useMyProfile';

const SELECT =
  'id, username, display_name, bio, avatar_path, gender, gender_visible, area:areas(id, display_name), profile_hobbies(experience_level, is_primary, seriousness, hobby:hobbies(id, slug, display_name)), profile_tags(tag:tags(id, display_name))';

export type OtherProfile = FullProfile & {
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
  isMe: boolean;
};

export function useProfileByUsername(username?: string, viewerId?: string) {
  return useQuery({
    queryKey: queryKeys.profile(username),
    enabled: !!username,
    queryFn: async (): Promise<OtherProfile> => {
      const { data, error } = await supabase
        .from('profiles')
        .select(SELECT)
        .eq('username', username!)
        .single();
      if (error) throw error;
      const profile = data as unknown as FullProfile;

      const { data: counts } = await supabase
        .rpc('profile_follow_counts', { p: profile.id })
        .single();

      let isFollowing = false;
      if (viewerId && viewerId !== profile.id) {
        // RLS allows reading your own follow edge (follower_id = you).
        const { count } = await supabase
          .from('follows')
          .select('*', { count: 'exact', head: true })
          .eq('follower_id', viewerId)
          .eq('followee_id', profile.id);
        isFollowing = (count ?? 0) > 0;
      }

      return {
        ...profile,
        followerCount: counts?.followers ?? 0,
        followingCount: counts?.following ?? 0,
        isFollowing,
        isMe: viewerId === profile.id,
      };
    },
  });
}
