import { useQuery } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { signOut } from '@/features/auth/hooks/useAuthActions';
import { Avatar } from '@/features/profile/components/Avatar';
import { CountsRow, HobbyBadges } from '@/features/profile/components/ProfileDetails';
import { useMyProfile } from '@/features/profile/hooks/useMyProfile';
import { useAddTag, useRemoveTag } from '@/features/profile/hooks/useProfileTags';
import { useUpdateProfile } from '@/features/profile/hooks/useUpdateProfile';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/lib/supabase/client';
import { uploadImage } from '@/lib/supabase/storage';
import { compressImage } from '@/utils/image';
import { useSessionStore } from '@/stores/session';

export default function ProfileScreen() {
  const theme = useTheme();
  const session = useSessionStore((s) => s.session);
  const userId = session?.user?.id;

  const { data: profile, isLoading } = useMyProfile(userId);
  const update = useUpdateProfile(userId);
  const addTag = useAddTag(userId);
  const removeTag = useRemoveTag(userId);
  const counts = useQuery({
    queryKey: ['followCounts', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await supabase.rpc('profile_follow_counts', { p: userId! }).single();
      return data as { followers: number; following: number } | null;
    },
  });

  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [uploading, setUploading] = useState(false);
  const [tagDraft, setTagDraft] = useState('');

  const tags = (profile?.profile_tags ?? [])
    .map((t) => t.tag)
    .filter((t): t is { id: number; display_name: string } => !!t);

  function addTagNow() {
    const v = tagDraft.trim();
    if (v) addTag.mutate(v, { onSuccess: () => setTagDraft('') });
  }

  async function changeAvatar() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (res.canceled || !userId) return;
    setUploading(true);
    try {
      const path = `${userId}/avatar_${Date.now()}.jpg`;
      const uri = await compressImage(res.assets[0].uri, 512);
      await uploadImage('avatars', path, uri, 'image/jpeg');
      await update.mutateAsync({ avatar_path: path });
    } finally {
      setUploading(false);
    }
  }

  if (isLoading || !profile) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
      <Pressable onPress={changeAvatar} style={styles.avatarWrap}>
        <Avatar path={profile.avatar_path} name={profile.display_name} size={96} />
        <ThemedText type="link" themeColor="textSecondary">
          {uploading ? 'Uploading…' : 'Change photo'}
        </ThemedText>
      </Pressable>

      <View style={styles.headerText}>
        <ThemedText type="subtitle">{profile.display_name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          @{profile.username}
          {profile.area ? ` · ${profile.area.display_name}` : ''}
        </ThemedText>
      </View>

      <CountsRow
        followers={counts.data?.followers ?? 0}
        following={counts.data?.following ?? 0}
        profileId={profile.id}
        username={profile.username}
      />

      <HobbyBadges hobbies={profile.profile_hobbies} />

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText type="smallBold">Bio</ThemedText>
          {!editingBio ? (
            <Pressable
              onPress={() => {
                setBioDraft(profile.bio ?? '');
                setEditingBio(true);
              }}>
              <ThemedText type="linkPrimary">Edit</ThemedText>
            </Pressable>
          ) : null}
        </View>
        {editingBio ? (
          <View style={{ gap: 10 }}>
            <TextField
              multiline
              numberOfLines={3}
              placeholder="Tell people about yourself…"
              value={bioDraft}
              onChangeText={setBioDraft}
              style={styles.bioInput}
            />
            <View style={styles.editActions}>
              <Button title="Cancel" variant="secondary" onPress={() => setEditingBio(false)} />
              <Button
                title="Save"
                loading={update.isPending}
                onPress={async () => {
                  await update.mutateAsync({ bio: bioDraft.trim() || null });
                  setEditingBio(false);
                }}
              />
            </View>
          </View>
        ) : (
          <ThemedText type="small" themeColor={profile.bio ? 'text' : 'textSecondary'}>
            {profile.bio || 'No bio yet.'}
          </ThemedText>
        )}
      </View>

      <View style={styles.section}>
        <ThemedText type="smallBold">Hobby tags ({tags.length}/10)</ThemedText>
        {tags.length ? (
          <View style={styles.tagWrap}>
            {tags.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => removeTag.mutate(t.id)}
                style={[styles.tagChip, { backgroundColor: theme.backgroundSelected }]}>
                <ThemedText type="small">#{t.display_name} ✕</ThemedText>
              </Pressable>
            ))}
          </View>
        ) : (
          <ThemedText type="small" themeColor="textSecondary">
            Add up to 10 tags so people can find you.
          </ThemedText>
        )}
        {tags.length < 10 ? (
          <View style={styles.tagAddRow}>
            <View style={{ flex: 1 }}>
              <TextField
                placeholder="Add a tag…"
                autoCapitalize="none"
                value={tagDraft}
                onChangeText={setTagDraft}
                onSubmitEditing={addTagNow}
              />
            </View>
            <Button title="Add" loading={addTag.isPending} onPress={addTagNow} />
          </View>
        ) : null}
      </View>

      <View style={styles.spacer} />
      <Button title="Sign out" variant="secondary" onPress={() => signOut()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 20, gap: 16 },
  avatarWrap: { alignItems: 'center', gap: 8 },
  headerText: { alignItems: 'center', gap: 2 },
  section: { gap: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bioInput: { height: 90, paddingTop: 12, textAlignVertical: 'top' },
  editActions: { flexDirection: 'row', gap: 12, justifyContent: 'flex-end' },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagChip: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 },
  tagAddRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  spacer: { height: 8 },
});
