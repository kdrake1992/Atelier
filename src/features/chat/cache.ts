import type { QueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/queryClient';
import type { Message } from './types';

// Messages are cached newest-first. Upsert de-dups by client_msg_id (our own
// optimistic/echoed sends) or id (others' messages), so the optimistic bubble,
// the RPC return, and the realtime INSERT all collapse into one entry.
export function upsertMessage(qc: QueryClient, conversationId: string, msg: Message) {
  qc.setQueryData<Message[]>(queryKeys.messages(conversationId), (old = []) => {
    const idx = old.findIndex(
      (m) => (!!msg.client_msg_id && m.client_msg_id === msg.client_msg_id) || m.id === msg.id,
    );
    if (idx >= 0) {
      const copy = [...old];
      copy[idx] = { ...copy[idx], ...msg };
      return copy;
    }
    return [msg, ...old];
  });
}

export function patchMessageByClientId(
  qc: QueryClient,
  conversationId: string,
  clientMsgId: string,
  patch: Partial<Message>,
) {
  qc.setQueryData<Message[]>(queryKeys.messages(conversationId), (old = []) =>
    old.map((m) => (m.client_msg_id === clientMsgId ? { ...m, ...patch } : m)),
  );
}
