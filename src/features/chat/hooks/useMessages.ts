import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';
import type { Message } from '../types';

// Newest-first (rendered in an inverted list). MVP loads the latest 50;
// keyset "load older" pagination is a later polish.
export function useMessages(conversationId?: string) {
  return useQuery({
    queryKey: queryKeys.messages(conversationId ?? ''),
    enabled: !!conversationId,
    queryFn: async (): Promise<Message[]> => {
      const { data, error } = await supabase
        .from('messages')
        .select('id, conversation_id, sender_id, body, created_at, client_msg_id')
        .eq('conversation_id', conversationId!)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data ?? []) as Message[];
    },
  });
}
