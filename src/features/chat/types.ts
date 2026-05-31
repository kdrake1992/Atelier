export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string | null;
  body: string | null;
  created_at: string;
  client_msg_id: string | null;
  // client-only flags for optimistic UI
  pending?: boolean;
  failed?: boolean;
};

export type Thread = {
  conversation_id: string;
  type: 'direct' | 'group';
  title: string | null;
  other_id: string | null;
  other_username: string | null;
  other_display_name: string | null;
  other_avatar_path: string | null;
  member_count: number;
  is_muted: boolean;
  last_message_at: string | null;
  last_message_preview: string | null;
  unread: number;
};

// Display name for a thread (group title vs the other participant).
export function threadTitle(t: Pick<Thread, 'type' | 'title' | 'other_display_name' | 'member_count'>): string {
  if (t.type === 'group') return t.title || `Group · ${t.member_count} members`;
  return t.other_display_name ?? 'Chat';
}
