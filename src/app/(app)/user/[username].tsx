import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { useStartConversation } from '@/features/chat/hooks/useStartConversation';
import { useToggleBlock } from '@/features/moderation/useModeration';
import { Avatar } from '@/features/profile/components/Avatar';
import { CountsRow, HobbyBadges, TagChips } from '@/features/profile/components/ProfileDetails';
import { useProfileByUsername } from '@/features/profile/hooks/useProfileByUsername';
import { useToggleFollow } from '@/features/profile/hooks/useToggleFollow';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';

export default function UserProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { username } = useLocalSearchParams<{ username: string }>();
  const viewerId = useSessionStore((s) => s.session?.user?.id);

  const { data: profile, isLoading, error } = useProfileByUsername(username, viewerId);
  const toggleFollow = useToggleFollow(viewerId);
  const toggleBlock = useToggleBlock();
  const startConv = useStartConversation();

  async function message() {
    if (!profile) return;
    try {
      const conversationId = await startConv.mutateAsync(profile.id);
      router.push(`/chat/${conversationId}`);
    } catch (e) {
      // who_can_message / block rules can reject this; surfaced inline below.
    }
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: username ? `@${username}` : 'Profile' }} />
      {isLoading ? (
        <View style={[styles.center, { backgroundColor: theme.background }]}>
          <ActivityIndicator />
        </View>
      ) : error || !profile ? (
        <View style={[styles.center, { backgroundColor: theme.background }]}>
          <ThemedText>This profile isn&apos;t available.</ThemedText>
        </View>
      ) : (
        <ScrollView
          style={{ backgroundColor: theme.background }}
          contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <Avatar path={profile.avatar_path} name={profile.display_name} size={96} />
            <ThemedText type="subtitle">{profile.display_name}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              @{profile.username}
              {profile.area ? ` · ${profile.area.display_name}` : ''}
            </ThemedText>
          </View>

          <CountsRow
            followers={profile.followerCount}
            following={profile.followingCount}
            profileId={profile.id}
            username={profile.username}
          />
          <HobbyBadges hobbies={profile.profile_hobbies} />
          <TagChips tags={profile.profile_tags} />

          {profile.bio ? <ThemedText type="small">{profile.bio}</ThemedText> : null}

          {!profile.isMe ? (
            <View style={styles.actions}>
              <Button
                title={profile.isFollowing ? 'Following' : 'Follow'}
                variant={profile.isFollowing ? 'secondary' : 'primary'}
                loading={toggleFollow.isPending}
                onPress={() =>
                  toggleFollow.mutate({ targetId: profile.id, follow: !profile.isFollowing })
                }
              />
              <Button title="Message" variant="secondary" loading={startConv.isPending} onPress={message} />
            </View>
          ) : null}

          {!profile.isMe ? (
            <View style={styles.modRow}>
              <Pressable
                onPress={() =>
                  router.push(
                    `/report?type=user&id=${profile.id}&label=${encodeURIComponent('@' + profile.username)}`,
                  )
                }>
                <ThemedText type="small" themeColor="textSecondary">
                  Report
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={() =>
                  toggleBlock.mutate(
                    { targetId: profile.id, block: true },
                    { onSuccess: () => router.back() },
                  )
                }>
                <ThemedText type="small" style={{ color: '#e5484d' }}>
                  Block
                </ThemedText>
              </Pressable>
            </View>
          ) : null}

          {startConv.isError ? (
            <ThemedText type="small" style={styles.error}>
              {(startConv.error as Error).message}
            </ThemedText>
          ) : null}
        </ScrollView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 20, gap: 16 },
  header: { alignItems: 'center', gap: 4 },
  actions: { flexDirection: 'row', gap: 12 },
  modRow: { flexDirection: 'row', gap: 24, marginTop: 4 },
  error: { color: '#e5484d' },
});
