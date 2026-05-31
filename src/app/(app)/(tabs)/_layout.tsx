import { Tabs, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useThreads } from '@/features/chat/hooks/useThreads';

function MessagesButton() {
  const router = useRouter();
  const threads = useThreads();
  const unread = (threads.data ?? []).reduce((n, t) => n + (t.unread || 0), 0);
  return (
    <Pressable
      onPress={() => router.push('/messages')}
      style={styles.btn}
      accessibilityRole="button"
      accessibilityLabel="Messages">
      <ThemedText style={styles.icon}>💬</ThemedText>
      {unread > 0 ? (
        <View style={styles.badge}>
          <ThemedText style={styles.badgeText}>{unread > 99 ? '99+' : unread}</ThemedText>
        </View>
      ) : null}
    </Pressable>
  );
}

function SettingsButton() {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push('/settings')}
      style={styles.btn}
      accessibilityRole="button"
      accessibilityLabel="Settings">
      <ThemedText style={styles.icon}>⚙️</ThemedText>
    </Pressable>
  );
}

export default function TabsLayout() {
  const { t } = useTranslation();
  return (
    <Tabs screenOptions={{ headerShown: true }}>
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.home'), headerRight: () => <MessagesButton /> }}
      />
      <Tabs.Screen name="board" options={{ title: t('tabs.board') }} />
      <Tabs.Screen name="search" options={{ title: t('tabs.search') }} />
      <Tabs.Screen
        name="profile"
        options={{ title: t('tabs.profile'), headerRight: () => <SettingsButton /> }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  btn: { paddingHorizontal: 16, paddingVertical: 4 },
  icon: { fontSize: 20 },
  badge: {
    position: 'absolute',
    top: -2,
    right: 8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: '#e5484d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
