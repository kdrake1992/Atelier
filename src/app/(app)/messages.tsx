import { FlashList } from '@shopify/flash-list';
import { Stack, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useThreads } from '@/features/chat/hooks/useThreads';
import { threadTitle } from '@/features/chat/types';
import { Avatar } from '@/features/profile/components/Avatar';
import { useTheme } from '@/hooks/use-theme';
import { timeAgo } from '@/utils/time';

export default function MessagesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const threads = useThreads();

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Messages',
          headerRight: () => (
            <Pressable onPress={() => router.push('/new-group')} style={{ paddingHorizontal: 16 }}>
              <ThemedText type="linkPrimary">New group</ThemedText>
            </Pressable>
          ),
        }}
      />
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <FlashList
          data={threads.data ?? []}
          keyExtractor={(t) => t.conversation_id}
          contentContainerStyle={styles.list}
          refreshing={threads.isRefetching}
          onRefresh={() => threads.refetch()}
          ItemSeparatorComponent={() => (
            <View style={[styles.sep, { backgroundColor: theme.backgroundElement }]} />
          )}
          renderItem={({ item }) => {
            const name = threadTitle(item);
            return (
            <Pressable style={styles.row} onPress={() => router.push(`/chat/${item.conversation_id}`)}>
              <Avatar
                path={item.type === 'group' ? null : item.other_avatar_path}
                name={name}
                size={48}
              />
              <View style={styles.rowText}>
                <ThemedText type="smallBold" numberOfLines={1}>
                  {item.type === 'group' ? `👥 ${name}` : name}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
                  {item.last_message_preview ?? 'Say hello 👋'}
                </ThemedText>
              </View>
              <View style={styles.rowMeta}>
                <ThemedText type="small" themeColor="textSecondary">
                  {timeAgo(item.last_message_at)}
                </ThemedText>
                {item.unread > 0 ? (
                  <View style={styles.badge}>
                    <ThemedText style={styles.badgeText}>{item.unread}</ThemedText>
                  </View>
                ) : null}
              </View>
            </Pressable>
            );
          }}
          ListEmptyComponent={
            threads.isLoading ? (
              <ActivityIndicator style={{ marginTop: 32 }} />
            ) : (
              <View style={styles.empty}>
                <ThemedText type="subtitle">No messages yet</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Find people on the Board or Search, then start a conversation.
                </ThemedText>
              </View>
            )
          }
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowText: { flex: 1, gap: 2 },
  rowMeta: { alignItems: 'flex-end', gap: 4 },
  sep: { height: StyleSheet.hairlineWidth, marginLeft: 72 },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: '#3c87f7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', gap: 8, marginTop: 48, paddingHorizontal: 24 },
});
