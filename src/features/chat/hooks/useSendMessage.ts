import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';
import { uuidv4 } from '@/utils/uuid';
import { patchMessageByClientId, upsertMessage } from '../cache';
import type { Message } from '../types';

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: string): Promise<Message> => {
      const clientMsgId = uuidv4();
      const me = useSessionStore.getState().session?.user?.id ?? null;

      // Optimistic: show the bubble immediately.
      upsertMessage(queryClient, conversationId, {
        id: `temp-${clientMsgId}`,
        conversation_id: conversationId,
        sender_id: me,
        body,
        created_at: new Date().toISOString(),
        client_msg_id: clientMsgId,
        pending: true,
      });

      const { data, error } = await supabase.rpc('send_message', {
        p_conversation_id: conversationId,
        p_body: body,
        p_client_msg_id: clientMsgId,
      });
      if (error) {
        patchMessageByClientId(queryClient, conversationId, clientMsgId, {
          pending: false,
          failed: true,
        });
        throw error;
      }

      // Reconcile the optimistic bubble with the server row (de-dups by client_msg_id).
      const row = data as Message;
      upsertMessage(queryClient, conversationId, { ...row, pending: false, failed: false });
      queryClient.invalidateQueries({ queryKey: queryKeys.threads });
      return row;
    },
  });
}
