import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FeedPostCard } from '@/features/feed/components/FeedPostCard';
import { useFeed } from '@/features/feed/hooks/useFeed';
import { Avatar } from '@/features/profile/components/Avatar';
import { useMyProfile } from '@/features/profile/hooks/useMyProfile';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';

export default function FeedScreen() {
  const theme = useTheme();
  const router = useRouter();
  const feed = useFeed();
  const userId = useSessionStore((s) => s.session?.user?.id);
  const { data: profile } = useMyProfile(userId);

  const composer = (
    <Pressable
      style={[styles.composer, { backgroundColor: theme.backgroundElement }]}
      onPress={() => router.push('/compose')}>
      <Avatar path={profile?.avatar_path} name={profile?.display_name} size={36} />
      <ThemedText themeColor="textSecondary">Share something…</ThemedText>
    </Pressable>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <FlashList
        data={feed.data ?? []}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={composer}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => <FeedPostCard post={item} />}
        contentContainerStyle={styles.list}
        refreshing={feed.isRefetching}
        onRefresh={() => feed.refetch()}
        ListEmptyComponent={
          feed.isLoading ? (
            <ActivityIndicator style={{ marginTop: 24 }} />
          ) : (
            <View style={styles.empty}>
              <ThemedText type="subtitle">Your feed is empty</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Tap “Share something…” to make the first post, or follow people to see theirs.
              </ThemedText>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: 12 },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
  },
  empty: { alignItems: 'center', gap: 8, marginTop: 48, paddingHorizontal: 24 },
});
