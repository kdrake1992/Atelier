import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';

// Show notifications while the app is foregrounded.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Register this device's Expo push token (native only; needs an EAS projectId).
function useRegisterPushToken() {
  const userId = useSessionStore((s) => s.session?.user?.id);
  useEffect(() => {
    if (!userId || Platform.OS === 'web' || !Device.isDevice) return;
    let cancelled = false;
    (async () => {
      try {
        let status = (await Notifications.getPermissionsAsync()).status;
        if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
        if (status !== 'granted') return;

        const projectId =
          Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
        if (!projectId) return; // no EAS project yet → can't mint a token

        const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
        if (cancelled || !token) return;
        await supabase
          .from('push_tokens')
          .upsert({ profile_id: userId, token, platform: Platform.OS });
      } catch {
        // best-effort: if anything fails, the app just runs without push
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);
}

// Register the token + deep-link to a chat when a message notification is tapped.
export function usePushNotifications() {
  useRegisterPushToken();
  const router = useRouter();
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as { conversationId?: string };
      if (data?.conversationId) router.push(`/chat/${data.conversationId}`);
    });
    return () => sub.remove();
  }, [router]);
}
