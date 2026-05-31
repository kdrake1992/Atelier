import { Stack } from 'expo-router';

import { useInboxRealtime } from '@/features/chat/hooks/useChatRealtime';

// Authenticated area. The tab navigator lives in (tabs); stack screens
// (chat/[threadId], user/[username], post/[postId], new-post) push over the tabs.
export default function AppLayout() {
  // Keep the Home inbox (previews + unread badges) live across the whole app.
  useInboxRealtime();
  return <Stack screenOptions={{ headerShown: false }} />;
}
