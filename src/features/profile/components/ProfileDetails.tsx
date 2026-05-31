import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { ProfileHobby, ProfileTag } from '@/features/profile/hooks/useMyProfile';

export function HobbyBadges({ hobbies }: { hobbies: ProfileHobby[] }) {
  const theme = useTheme();
  if (!hobbies?.length) return null;
  return (
    <View style={styles.row}>
      {hobbies.map((h) => (
        <View
          key={h.hobby?.id ?? Math.random()}
          style={[styles.badge, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="smallBold">
            {h.is_primary ? '★ ' : ''}
            {h.hobby?.display_name}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            skill {h.experience_level}/5
            {h.seriousness ? ` · serious ${h.seriousness}/5` : ''}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

export function TagChips({ tags }: { tags: ProfileTag[] }) {
  const theme = useTheme();
  const items = (tags ?? [])
    .map((t) => t.tag)
    .filter((t): t is { id: number; display_name: string } => !!t);
  if (!items.length) return null;
  return (
    <View style={styles.row}>
      {items.map((t) => (
        <View key={t.id} style={[styles.tagChip, { backgroundColor: theme.backgroundSelected }]}>
          <ThemedText type="small">#{t.display_name}</ThemedText>
        </View>
      ))}
    </View>
  );
}

export function CountsRow({
  followers,
  following,
  profileId,
  username,
}: {
  followers: number;
  following: number;
  profileId?: string;
  username?: string;
}) {
  const router = useRouter();
  const go = (tab: 'followers' | 'following') => {
    if (!profileId) return;
    router.push(
      `/connections?id=${profileId}&username=${encodeURIComponent(username ?? '')}&tab=${tab}`,
    );
  };
  return (
    <View style={styles.counts}>
      <Pressable onPress={() => go('followers')} accessibilityRole="button">
        <ThemedText type="small">
          <ThemedText type="smallBold">{followers}</ThemedText> followers
        </ThemedText>
      </Pressable>
      <Pressable onPress={() => go('following')} accessibilityRole="button">
        <ThemedText type="small">
          <ThemedText type="smallBold">{following}</ThemedText> following
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, gap: 2 },
  tagChip: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 8 },
  counts: { flexDirection: 'row', gap: 20 },
});
