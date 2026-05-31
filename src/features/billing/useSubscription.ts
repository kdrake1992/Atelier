import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';
import type { Enums } from '@/lib/supabase/types';

// DEV stub for billing — calls dev_set_subscription. Replace the call site with a
// real RevenueCat (mobile) / Stripe (web) purchase flow before launch.
export function useSetSubscription(userId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (tier: Enums<'subscription_tier_t'>) => {
      const { error } = await supabase.rpc('dev_set_subscription', { p_tier: tier });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myProfile(userId) }),
  });
}
