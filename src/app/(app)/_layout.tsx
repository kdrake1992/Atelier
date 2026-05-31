import { Stack } from 'expo-router';

import { useInboxRealtime } from '@/features/chat/hooks/useChatRealtime';
import { usePushNotifications } from '@/features/notifications/usePushNotifications';

// Authenticated area. The tab navigator lives in (tabs); stack screens
// (chat/[threadId], user/[username], post/[postId], new-post) push over the tabs.
export default function AppLayout() {
  // Keep the Home inbox (previews + unread badges) live across the whole app.
  useInboxRealtime();
  // Register this device's push token + handle notification taps.
  usePushNotifications();
  return <Stack screenOptions={{ headerShown: false }} />;
}
