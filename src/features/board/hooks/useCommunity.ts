import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';
import type { BoardSection, Community, HobbyTerm } from '../types';

// The board's community + its sections + the hobby's vocabulary, all by hobby id.
export function useCommunity(hobbyId?: number) {
  return useQuery({
    queryKey: queryKeys.community(hobbyId),
    enabled: !!hobbyId,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data: community, error } = await supabase
        .from('communities')
        .select('id, name, slug')
        .eq('hobby_id', hobbyId!)
        .order('id')
        .limit(1)
        .single();
      if (error) throw error;

      const [{ data: sections }, { data: terms }] = await Promise.all([
        supabase
          .from('board_sections')
          .select('id, slug, name')
          .eq('community_id', community.id)
          .eq('is_active', true)
          .order('sort_order'),
        supabase
          .from('hobby_terms')
          .select('term_key, label, facet_values')
          .eq('hobby_id', hobbyId!)
          .order('sort_order'),
      ]);

      return {
        community: community as Community,
        sections: (sections ?? []) as BoardSection[],
        terms: (terms ?? []) as unknown as HobbyTerm[],
      };
    },
  });
}
