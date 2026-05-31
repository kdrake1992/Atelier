import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Segmented } from '@/components/ui/Segmented';
import { TextField } from '@/components/ui/TextField';
import { PostCard } from '@/features/board/components/PostCard';
import { useBoardPosts } from '@/features/board/hooks/usePosts';
import { useCommunity } from '@/features/board/hooks/useCommunity';
import { useMyProfile } from '@/features/profile/hooks/useMyProfile';
import { useDebounce } from '@/hooks/use-debounce';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';

export default function BoardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const userId = useSessionStore((s) => s.session?.user?.id);
  const { data: profile } = useMyProfile(userId);

  const myHobbies = useMemo(
    () =>
      (profile?.profile_hobbies ?? [])
        .filter((h) => h.hobby)
        .map((h) => ({ id: h.hobby!.id, name: h.hobby!.display_name, primary: h.is_primary })),
    [profile],
  );

  const [hobbyId, setHobbyId] = useState<number | null>(null);
  const [sectionId, setSectionId] = useState<number | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounce(searchInput);

  useEffect(() => {
    if (hobbyId == null && myHobbies.length) {
      setHobbyId((myHobbies.find((h) => h.primary) ?? myHobbies[0]).id);
    }
  }, [myHobbies, hobbyId]);

  const community = useCommunity(hobbyId ?? undefined);
  const communityId = community.data?.community.id;
  const posts = useBoardPosts(communityId, sectionId, search);

  if (!profile) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View style={styles.controls}>
        {myHobbies.length > 1 ? (
          <Segmented
            options={myHobbies.map((h) => ({ label: h.name, value: h.id }))}
            value={hobbyId}
            onChange={(v) => {
              setHobbyId(v);
              setSectionId(null);
            }}
          />
        ) : (
          <ThemedText type="subtitle">{community.data?.community.name ?? 'Board'}</ThemedText>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sectionRow}>
          <SectionChip label="All" active={sectionId == null} onPress={() => setSectionId(null)} />
          {community.data?.sections.map((s) => (
            <SectionChip
              key={s.id}
              label={s.name}
              active={sectionId === s.id}
              onPress={() => setSectionId(s.id)}
            />
          ))}
        </ScrollView>

        <TextField
          placeholder="Search posts…"
          autoCapitalize="none"
          value={searchInput}
          onChangeText={setSearchInput}
        />
      </View>

      <FlashList
        data={posts.data ?? []}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => <PostCard post={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        contentContainerStyle={styles.list}
        refreshing={posts.isRefetching}
        onRefresh={() => posts.refetch()}
        ListEmptyComponent={
          posts.isLoading ? (
            <ActivityIndicator style={{ marginTop: 24 }} />
          ) : (
            <ThemedText type="small" themeColor="textSecondary" style={styles.empty}>
              No posts yet. Be the first to post!
            </ThemedText>
          )
        }
      />

      {communityId ? (
        <Pressable
          style={styles.fab}
          onPress={() => router.push(`/new-post?hobbyId=${hobbyId}&communityId=${communityId}`)}>
          <ThemedText style={styles.fabText}>＋</ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}

function SectionChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, { backgroundColor: active ? '#3c87f7' : theme.backgroundElement }]}>
      <ThemedText type="small" style={{ color: active ? '#fff' : theme.text }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  controls: { padding: 16, gap: 12 },
  sectionRow: { gap: 8, paddingRight: 16 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999 },
  list: { padding: 16, paddingTop: 4, paddingBottom: 96 },
  empty: { textAlign: 'center', marginTop: 24 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3c87f7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 30 },
});
