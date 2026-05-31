import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Segmented';
import { TextField } from '@/components/ui/TextField';
import { useCreateFeedPost } from '@/features/feed/hooks/useFeedMutations';
import type { PostVisibility } from '@/features/feed/types';
import { useMyProfile } from '@/features/profile/hooks/useMyProfile';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';

const VISIBILITY_OPTIONS: { label: string; value: PostVisibility }[] = [
  { label: 'Public', value: 'public' },
  { label: 'Followers', value: 'followers' },
];

export default function ComposeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const userId = useSessionStore((s) => s.session?.user?.id);
  const { data: profile } = useMyProfile(userId);
  const create = useCreateFeedPost();

  const [body, setBody] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [visibility, setVisibility] = useState<PostVisibility>('public');
  const [hobbyId, setHobbyId] = useState<number | null>(null);

  const myHobbies = (profile?.profile_hobbies ?? [])
    .filter((h) => h.hobby)
    .map((h) => ({ label: h.hobby!.display_name, value: h.hobby!.id }));

  async function pickImage() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled) setImageUri(res.assets[0].uri);
  }

  async function submit() {
    if (!body.trim() && !imageUri) return;
    await create.mutateAsync({ body, imageUri, visibility, hobbyId });
    router.back();
  }

  const canPost = !!body.trim() || !!imageUri;

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'New post' }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
        <TextField
          multiline
          numberOfLines={5}
          placeholder="Share something with the community…"
          value={body}
          onChangeText={setBody}
          style={styles.body}
        />

        {imageUri ? (
          <View>
            <Image source={{ uri: imageUri }} style={styles.preview} contentFit="cover" />
            <Pressable onPress={() => setImageUri(null)}>
              <ThemedText type="linkPrimary">Remove photo</ThemedText>
            </Pressable>
          </View>
        ) : (
          <Button title="Add photo" variant="secondary" onPress={pickImage} />
        )}

        <ThemedText type="smallBold">Visibility</ThemedText>
        <Segmented options={VISIBILITY_OPTIONS} value={visibility} onChange={setVisibility} />

        {myHobbies.length ? (
          <>
            <ThemedText type="smallBold">Tag a hobby (optional)</ThemedText>
            <Segmented
              options={[{ label: 'None', value: 0 }, ...myHobbies]}
              value={hobbyId ?? 0}
              onChange={(v) => setHobbyId(v === 0 ? null : v)}
            />
          </>
        ) : null}

        {create.isError ? (
          <ThemedText type="small" style={styles.error}>
            {(create.error as Error).message}
          </ThemedText>
        ) : null}

        <Button title="Post" loading={create.isPending} disabled={!canPost} onPress={submit} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, gap: 14 },
  body: { height: 130, paddingTop: 12, textAlignVertical: 'top' },
  preview: { width: '100%', aspectRatio: 1, borderRadius: 12, marginBottom: 8 },
  error: { color: '#e5484d' },
});
