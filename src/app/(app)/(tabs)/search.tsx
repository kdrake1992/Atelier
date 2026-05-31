import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Segmented } from '@/components/ui/Segmented';
import { TextField } from '@/components/ui/TextField';
import { GENDER_OPTIONS } from '@/features/profile/constants';
import { Avatar } from '@/features/profile/components/Avatar';
import { useHobbies } from '@/features/profile/hooks/useHobbies';
import { useMyProfile } from '@/features/profile/hooks/useMyProfile';
import { useToggleFollow } from '@/features/profile/hooks/useToggleFollow';
import { useUserSearch } from '@/features/search/useUserSearch';
import { useDebounce } from '@/hooks/use-debounce';
import { useTheme } from '@/hooks/use-theme';
import type { Gender } from '@/lib/supabase/types';
import { useSessionStore } from '@/stores/session';

const EXPERIENCE_OPTS = [
  { label: 'Any', value: 0 },
  { label: '1+', value: 1 },
  { label: '2+', value: 2 },
  { label: '3+', value: 3 },
  { label: '4+', value: 4 },
  { label: '5', value: 5 },
];
const GENDER_OPTS = [{ label: 'Any', value: 'any' as const }, ...GENDER_OPTIONS];

export default function SearchScreen() {
  const theme = useTheme();
  const router = useRouter();
  const viewerId = useSessionStore((s) => s.session?.user?.id);
  const { data: me } = useMyProfile(viewerId);
  const hobbies = useHobbies();
  const toggleFollow = useToggleFollow(viewerId);

  const [query, setQuery] = useState('');
  const [hobbyId, setHobbyId] = useState<number | null>(null);
  const [minExp, setMinExp] = useState<number>(0);
  const [minSer, setMinSer] = useState<number>(0);
  const [gender, setGender] = useState<'any' | Gender>('any');
  const [myAreaOnly, setMyAreaOnly] = useState(false);

  const debouncedQuery = useDebounce(query);
  const results = useUserSearch({
    query: debouncedQuery,
    hobbyId,
    minExperience: minExp || null,
    minSeriousness: minSer || null,
    gender: gender === 'any' ? null : (gender as Gender),
    areaId: myAreaOnly ? (me?.area?.id ?? null) : null,
  });

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View style={styles.controls}>
        <TextField placeholder="Search by name or @username…" autoCapitalize="none" value={query} onChangeText={setQuery} />

        <ThemedText type="smallBold">Hobby</ThemedText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          <Chip label="Any" active={hobbyId == null} onPress={() => setHobbyId(null)} />
          {hobbies.data?.map((h) => (
            <Chip key={h.id} label={h.display_name} active={hobbyId === h.id} onPress={() => setHobbyId(h.id)} />
          ))}
        </ScrollView>

        <ThemedText type="smallBold">Min experience{hobbyId == null ? ' (pick a hobby)' : ''}</ThemedText>
        <Segmented options={EXPERIENCE_OPTS} value={minExp} onChange={setMinExp} />

        <ThemedText type="smallBold">Min seriousness{hobbyId == null ? ' (pick a hobby)' : ''}</ThemedText>
        <Segmented options={EXPERIENCE_OPTS} value={minSer} onChange={setMinSer} />

        <ThemedText type="smallBold">Gender</ThemedText>
        <Segmented options={GENDER_OPTS} value={gender} onChange={setGender} />

        <View style={styles.switchRow}>
          <ThemedText type="small">In my area only{me?.area ? ` (${me.area.display_name})` : ''}</ThemedText>
          <Switch value={myAreaOnly} onValueChange={setMyAreaOnly} disabled={!me?.area} />
        </View>
      </View>

      <FlashList
        data={results.data ?? []}
        keyExtractor={(u) => u.id}
        contentContainerStyle={styles.list}
        refreshing={results.isRefetching}
        onRefresh={() => results.refetch()}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable style={styles.user} onPress={() => router.push(`/user/${item.username}`)}>
              <Avatar path={item.avatar_path} name={item.display_name} size={44} />
              <View style={{ flex: 1 }}>
                <ThemedText type="smallBold">{item.display_name}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
                  @{item.username}
                  {item.area_label ? ` · ${item.area_label}` : ''}
                </ThemedText>
              </View>
            </Pressable>
            <Pressable
              onPress={() => toggleFollow.mutate({ targetId: item.id, follow: !item.viewer_follows })}
              style={[styles.followBtn, { backgroundColor: item.viewer_follows ? theme.backgroundElement : '#3c87f7' }]}>
              <ThemedText type="small" style={{ color: item.viewer_follows ? theme.text : '#fff' }}>
                {item.viewer_follows ? 'Following' : 'Follow'}
              </ThemedText>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          results.isLoading ? (
            <ActivityIndicator style={{ marginTop: 24 }} />
          ) : (
            <ThemedText type="small" themeColor="textSecondary" style={styles.empty}>
              No members match these filters.
            </ThemedText>
          )
        }
      />
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} style={[styles.chip, { backgroundColor: active ? '#3c87f7' : theme.backgroundElement }]}>
      <ThemedText type="small" style={{ color: active ? '#fff' : theme.text }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  controls: { padding: 16, gap: 8 },
  chipRow: { gap: 8, paddingRight: 16 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  user: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  followBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999 },
  empty: { textAlign: 'center', marginTop: 24 },
});
