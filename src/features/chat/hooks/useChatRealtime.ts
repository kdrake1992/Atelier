import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';
import { upsertMessage } from '../cache';
import type { Message } from '../types';

// Live messages for the open thread. RLS scopes the subscription to rows we may read.
export function useThreadRealtime(conversationId?: string) {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!conversationId) return;
    const channel = supabase
      .channel(`conv:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          upsertMessage(queryClient, conversationId, payload.new as Message);
          queryClient.invalidateQueries({ queryKey: queryKeys.threads });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, queryClient]);
}

// App-wide: any new message in one of my conversations refreshes the Home inbox
// (preview + unread). RLS ensures we only receive our own conversations' rows.
export function useInboxRealtime() {
  const queryClient = useQueryClient();
  const userId = useSessionStore((s) => s.session?.user?.id);
  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel('inbox')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        () => queryClient.invalidateQueries({ queryKey: queryKeys.threads }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, queryClient]);
}
