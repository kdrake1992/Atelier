import { FlashList } from '@shopify/flash-list';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Segmented } from '@/components/ui/Segmented';
import { Avatar } from '@/features/profile/components/Avatar';
import { useFollowList, type FollowTab } from '@/features/profile/hooks/useFollowList';
import { useToggleFollow } from '@/features/profile/hooks/useToggleFollow';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';

const TABS: { label: string; value: FollowTab }[] = [
  { label: 'Followers', value: 'followers' },
  { label: 'Following', value: 'following' },
];

export default function ConnectionsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id, username, tab } = useLocalSearchParams<{
    id: string;
    username: string;
    tab: FollowTab;
  }>();
  const viewerId = useSessionStore((s) => s.session?.user?.id);
  const [active, setActive] = useState<FollowTab>(tab === 'following' ? 'following' : 'followers');

  const list = useFollowList(id, active);
  const toggleFollow = useToggleFollow(viewerId);

  return (
    <>
      <Stack.Screen
        options={{ headerShown: true, title: username ? `@${username}` : 'Connections' }}
      />
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <View style={styles.tabs}>
          <Segmented options={TABS} value={active} onChange={setActive} />
        </View>
        <FlashList
          data={list.data ?? []}
          keyExtractor={(u) => u.id}
          contentContainerStyle={styles.list}
          refreshing={list.isRefetching}
          onRefresh={() => list.refetch()}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Pressable style={styles.user} onPress={() => router.push(`/user/${item.username}`)}>
                <Avatar path={item.avatar_path} name={item.display_name} size={44} />
                <View>
                  <ThemedText type="smallBold">{item.display_name}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    @{item.username}
                  </ThemedText>
                </View>
              </Pressable>
              {item.id !== viewerId ? (
                <Pressable
                  onPress={() =>
                    toggleFollow.mutate({ targetId: item.id, follow: !item.viewer_follows })
                  }
                  style={[
                    styles.followBtn,
                    { backgroundColor: item.viewer_follows ? theme.backgroundElement : '#3c87f7' },
                  ]}>
                  <ThemedText type="small" style={{ color: item.viewer_follows ? theme.text : '#fff' }}>
                    {item.viewer_follows ? 'Following' : 'Follow'}
                  </ThemedText>
                </Pressable>
              ) : null}
            </View>
          )}
          ListEmptyComponent={
            list.isLoading ? (
              <ActivityIndicator style={{ marginTop: 24 }} />
            ) : (
              <ThemedText type="small" themeColor="textSecondary" style={styles.empty}>
                {active === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}
              </ThemedText>
            )
          }
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  tabs: { padding: 16 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  user: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  followBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999 },
  empty: { textAlign: 'center', marginTop: 24 },
});
