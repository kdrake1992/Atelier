import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';

export type ProfileHobby = {
  experience_level: number;
  is_primary: boolean;
  seriousness: number | null;
  hobby: { id: number; slug: string; display_name: string } | null;
};

export type ProfileTag = { tag: { id: number; display_name: string } | null };

export type FullProfile = {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_path: string | null;
  gender: string | null;
  gender_visible: boolean;
  tier: string;
  area: { id: number; display_name: string } | null;
  profile_hobbies: ProfileHobby[];
  profile_tags: ProfileTag[];
};

const SELECT =
  'id, username, display_name, bio, avatar_path, gender, gender_visible, tier, area:areas(id, display_name), profile_hobbies(experience_level, is_primary, seriousness, hobby:hobbies(id, slug, display_name)), profile_tags(tag:tags(id, display_name))';

export function useMyProfile(userId?: string) {
  return useQuery({
    queryKey: queryKeys.myProfile(userId),
    enabled: !!userId,
    queryFn: async (): Promise<FullProfile> => {
      const { data, error } = await supabase
        .from('profiles')
        .select(SELECT)
        .eq('id', userId!)
        .single();
      if (error) throw error;
      return data as unknown as FullProfile;
    },
  });
}
