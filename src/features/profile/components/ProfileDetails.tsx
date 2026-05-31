import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { ProfileHobby } from '@/features/profile/hooks/useMyProfile';

export function HobbyBadges({ hobbies }: { hobbies: ProfileHobby[] }) {
  const theme = useTheme();
  if (!hobbies?.length) return null;
  return (
    <View style={styles.row}>
      {hobbies.map((h) => (
        <View
          key={h.hobby?.id ?? Math.random()}
          style={[styles.badge, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="small">
            {h.is_primary ? '★ ' : ''}
            {h.hobby?.display_name} · {'●'.repeat(h.experience_level)}
            {'○'.repeat(5 - h.experience_level)}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

export function CountsRow({ followers, following }: { followers: number; following: number }) {
  return (
    <View style={styles.counts}>
      <ThemedText type="small">
        <ThemedText type="smallBold">{followers}</ThemedText> followers
      </ThemedText>
      <ThemedText type="small">
        <ThemedText type="smallBold">{following}</ThemedText> following
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999 },
  counts: { flexDirection: 'row', gap: 20 },
});
