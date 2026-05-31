import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';
import type { Gender } from '@/lib/supabase/types';

export type UserSearchResult = {
  id: string;
  username: string;
  display_name: string;
  avatar_path: string | null;
  area_id: number | null;
  area_label: string | null;
  viewer_follows: boolean;
};

export type UserSearchFilters = {
  query?: string;
  hobbyId?: number | null;
  minExperience?: number | null;
  minSeriousness?: number | null;
  gender?: Gender | null;
  areaId?: number | null;
};

export function useUserSearch(filters: UserSearchFilters) {
  return useQuery({
    queryKey: ['userSearch', filters],
    queryFn: async (): Promise<UserSearchResult[]> => {
      // Args have SQL defaults, so they're typed optional — pass undefined (omitted
      // from the request) rather than null to fall back to the defaults.
      const { data, error } = await supabase.rpc('search_users', {
        p_query: filters.query?.trim() || undefined,
        p_hobby_id: filters.hobbyId ?? undefined,
        p_min_experience: filters.minExperience ?? undefined,
        p_min_seriousness: filters.minSeriousness ?? undefined,
        p_gender: filters.gender ?? undefined,
        p_area_id: filters.areaId ?? undefined,
      });
      if (error) throw error;
      return (data ?? []) as UserSearchResult[];
    },
  });
}
