import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Segmented';
import { EXPERIENCE_LEVELS } from '@/features/profile/constants';
import { useHobbies } from '@/features/profile/hooks/useHobbies';
import { useAddHobby, useRemoveHobby } from '@/features/profile/hooks/useManageHobbies';
import { useMyProfile } from '@/features/profile/hooks/useMyProfile';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';

export default function ManageHobbiesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const userId = useSessionStore((s) => s.session?.user?.id);
  const { data: profile, isLoading } = useMyProfile(userId);
  const catalog = useHobbies();
  const addHobby = useAddHobby(userId);
  const removeHobby = useRemoveHobby(userId);
  const [pick, setPick] = useState<number | null>(null);
  const [exp, setExp] = useState<number>(3);
  const [ser, setSer] = useState<number>(3);

  const mine = (profile?.profile_hobbies ?? [])
    .map((h) => h.hobby)
    .filter((h): h is { id: number; slug: string; display_name: string } => !!h);
  const mineIds = new Set(mine.map((h) => h.id));
  const available = (catalog.data ?? []).filter((h) => !mineIds.has(h.id));
  const limitReached =
    addHobby.isError && (addHobby.error as Error).message.includes('HOBBY_LIMIT');

  function add() {
    if (pick == null) return;
    addHobby.mutate(
      { hobbyId: pick, experience: exp, seriousness: ser },
      { onSuccess: () => setPick(null) },
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'My hobbies' }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
        {isLoading || !profile ? (
          <ActivityIndicator style={{ marginTop: 24 }} />
        ) : (
          <>
            <ThemedText type="smallBold">Your hobbies ({mine.length})</ThemedText>
            {mine.map((h) => (
              <View key={h.id} style={[styles.row, { backgroundColor: theme.backgroundElement }]}>
                <ThemedText>{h.display_name}</ThemedText>
                {mine.length > 1 ? (
                  <Pressable onPress={() => removeHobby.mutate(h.id)}>
                    <ThemedText type="small" style={{ color: '#e5484d' }}>
                      Remove
                    </ThemedText>
                  </Pressable>
                ) : (
                  <ThemedText type="small" themeColor="textSecondary">
                    primary
                  </ThemedText>
                )}
              </View>
            ))}

            <View style={styles.divider} />
            <ThemedText type="smallBold">Add a hobby</ThemedText>
            {available.length ? (
              <View style={styles.chips}>
                {available.map((h) => (
                  <Pressable
                    key={h.id}
                    onPress={() => setPick(h.id)}
                    style={[
                      styles.chip,
                      { backgroundColor: pick === h.id ? '#3c87f7' : theme.backgroundElement },
                    ]}>
                    <ThemedText type="small" style={{ color: pick === h.id ? '#fff' : theme.text }}>
                      {h.display_name}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            ) : (
              <ThemedText type="small" themeColor="textSecondary">
                You&apos;ve added every available hobby.
              </ThemedText>
            )}

            {pick != null ? (
              <>
                <ThemedText type="small" themeColor="textSecondary">
                  Experience (1 new – 5 expert)
                </ThemedText>
                <Segmented
                  options={EXPERIENCE_LEVELS.map((n) => ({ label: String(n), value: n }))}
                  value={exp}
                  onChange={setExp}
                />
                <ThemedText type="small" themeColor="textSecondary">
                  Seriousness (1 relaxed – 5 serious)
                </ThemedText>
                <Segmented
                  options={EXPERIENCE_LEVELS.map((n) => ({ label: String(n), value: n }))}
                  value={ser}
                  onChange={setSer}
                />
              </>
            ) : null}

            {limitReached ? (
              <View style={{ gap: 8 }}>
                <ThemedText type="small" style={{ color: '#e5484d' }}>
                  You&apos;ve reached your hobby limit on the {profile.tier} plan.
                </ThemedText>
                <Button
                  title="Upgrade to Atelier Plus"
                  variant="secondary"
                  onPress={() => router.push('/settings/upgrade')}
                />
              </View>
            ) : addHobby.isError ? (
              <ThemedText type="small" style={{ color: '#e5484d' }}>
                {(addHobby.error as Error).message}
              </ThemedText>
            ) : null}

            <Button title="Add hobby" loading={addHobby.isPending} disabled={pick == null} onPress={add} />
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
  },
  divider: { height: 1, backgroundColor: '#8883', marginVertical: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999 },
});
