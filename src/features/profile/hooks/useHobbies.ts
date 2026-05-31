import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';

export type Hobby = {
  id: number;
  slug: string;
  display_name: string;
  category: string | null;
};

export function useHobbies() {
  return useQuery({
    queryKey: queryKeys.hobbies,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<Hobby[]> => {
      const { data, error } = await supabase
        .from('hobbies')
        .select('id, slug, display_name, category')
        .eq('is_active', true)
        .order('sort_order');
      if (error) throw error;
      return data as Hobby[];
    },
  });
}
