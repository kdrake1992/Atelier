import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';

export type Area = { id: number; display_name: string };

export function useAreaSearch(query: string) {
  const q = query.trim();
  return useQuery({
    queryKey: ['areaSearch', q],
    enabled: q.length >= 2,
    queryFn: async (): Promise<Area[]> => {
      const { data, error } = await supabase
        .from('areas')
        .select('id, display_name')
        .ilike('name', `%${q}%`)
        .eq('is_active', true)
        .order('population', { ascending: false, nullsFirst: false })
        .limit(20);
      if (error) throw error;
      return data as Area[];
    },
  });
}
