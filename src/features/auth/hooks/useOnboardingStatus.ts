import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';

export type MyProfileSummary = {
  id: string;
  username: string;
  display_name: string;
  onboarding_complete: boolean;
};

// Drives the auth gate: is there a profile row and is onboarding finished?
export function useOnboardingStatus(userId?: string) {
  return useQuery({
    queryKey: queryKeys.myProfile(userId),
    enabled: !!userId,
    staleTime: 0,
    queryFn: async (): Promise<MyProfileSummary> => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, onboarding_complete')
        .eq('id', userId!)
        .single();
      if (error) throw error;
      return data as MyProfileSummary;
    },
  });
}
