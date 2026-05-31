import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';
import type { Thread } from '../types';

export function useThreads() {
  return useQuery({
    queryKey: queryKeys.threads,
    queryFn: async (): Promise<Thread[]> => {
      const { data, error } = await supabase.rpc('my_conversations');
      if (error) throw error;
      return (data ?? []) as Thread[];
    },
  });
}
