import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useCommunity } from '@/features/board/hooks/useCommunity';
import { useCreatePost } from '@/features/board/hooks/usePosts';
import { useTheme } from '@/hooks/use-theme';

export default function NewPostScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { hobbyId, communityId } = useLocalSearchParams<{ hobbyId: string; communityId: string }>();
  const hid = Number(hobbyId);
  const cid = Number(communityId);

  const community = useCommunity(Number.isFinite(hid) ? hid : undefined);
  const create = useCreatePost();
  const [sectionId, setSectionId] = useState<number | null>(null);
  const [body, setBody] = useState('');

  async function submit() {
    if (!body.trim()) return;
    await create.mutateAsync({ communityId: cid, sectionId, hobbyId: hid, body: body.trim() });
    router.back();
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'New post' }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
        <ThemedText type="smallBold">Section</ThemedText>
        <View style={styles.chips}>
          <Chip label="General" active={sectionId == null} onPress={() => setSectionId(null)} />
          {community.data?.sections.map((s) => (
            <Chip
              key={s.id}
              label={s.name}
              active={sectionId === s.id}
              onPress={() => setSectionId(s.id)}
            />
          ))}
        </View>

        <TextField
          label="Your post"
          multiline
          numberOfLines={6}
          value={body}
          onChangeText={setBody}
          placeholder="Share something with the community…"
          style={styles.body}
        />

        {create.isError ? (
          <ThemedText type="small" style={styles.error}>
            {(create.error as Error).message}
          </ThemedText>
        ) : null}

        <Button title="Post" loading={create.isPending} disabled={!body.trim()} onPress={submit} />
      </ScrollView>
    </>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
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
  scroll: { padding: 20, gap: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999 },
  body: { height: 160, paddingTop: 12, textAlignVertical: 'top' },
  error: { color: '#e5484d' },
});
