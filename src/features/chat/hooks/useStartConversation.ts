import { useMutation } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';

// Opens (or reuses) a 1:1 conversation, honoring blocks + who_can_message server-side.
export function useStartConversation() {
  return useMutation({
    mutationFn: async (otherProfileId: string): Promise<string> => {
      const { data, error } = await supabase.rpc('start_direct_conversation', {
        other_profile_id: otherProfileId,
      });
      if (error) throw error;
      return data as string; // conversation id
    },
  });
}
