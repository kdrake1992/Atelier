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
  other_id: string;
  other_username: string;
  other_display_name: string;
  other_avatar_path: string | null;
  last_message_at: string | null;
  last_message_preview: string | null;
  unread: number;
};
