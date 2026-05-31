import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useComments, useCreateComment } from '@/features/board/hooks/useComments';
import { usePost } from '@/features/board/hooks/usePosts';
import { useDeletePost } from '@/features/feed/hooks/useFeedMutations';
import { Avatar } from '@/features/profile/components/Avatar';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';
import { timeAgo } from '@/utils/time';

export default function PostDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const post = usePost(postId);
  const comments = useComments(postId);
  const createComment = useCreateComment(postId ?? '');
  const me = useSessionStore((s) => s.session?.user?.id);
  const del = useDeletePost();
  const isMine = !!me && post.data?.author?.id === me;
  const [draft, setDraft] = useState('');

  async function onDelete() {
    if (!postId) return;
    await del.mutateAsync(postId);
    router.back();
  }

  async function send() {
    const body = draft.trim();
    if (!body) return;
    setDraft('');
    await createComment.mutateAsync(body);
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Post',
          headerRight: isMine
            ? () => (
                <Pressable onPress={onDelete} style={{ paddingHorizontal: 16 }}>
                  <ThemedText type="smallBold" style={{ color: '#e5484d' }}>
                    Delete
                  </ThemedText>
                </Pressable>
              )
            : () => (
                <Pressable
                  onPress={() => router.push(`/report?type=post&id=${postId}&label=post`)}
                  style={{ paddingHorizontal: 16 }}>
                  <ThemedText type="smallBold" themeColor="textSecondary">
                    Report
                  </ThemedText>
                </Pressable>
              ),
        }}
      />
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: theme.background }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll}>
          {post.isLoading || !post.data ? (
            <ActivityIndicator style={{ marginTop: 24 }} />
          ) : (
            <View style={styles.post}>
              <Pressable
                style={styles.author}
                onPress={() =>
                  post.data?.author && router.push(`/user/${post.data.author.username}`)
                }>
                <Avatar
                  path={post.data.author?.avatar_path}
                  name={post.data.author?.display_name}
                  size={40}
                />
                <View>
                  <ThemedText type="smallBold">{post.data.author?.display_name}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    @{post.data.author?.username} · {timeAgo(post.data.created_at)}
                  </ThemedText>
                </View>
              </Pressable>
              {post.data.section?.name ? (
                <ThemedText type="small" themeColor="textSecondary">
                  in {post.data.section.name}
                </ThemedText>
              ) : null}
              {post.data.body ? <ThemedText>{post.data.body}</ThemedText> : null}
            </View>
          )}

          <ThemedText type="smallBold" style={styles.commentsHeader}>
            Comments
          </ThemedText>
          {comments.data?.length ? (
            comments.data.map((c) => (
              <View key={c.id} style={[styles.comment, { borderBottomColor: theme.backgroundElement }]}>
                <View style={styles.commentHead}>
                  <Avatar path={c.author?.avatar_path} name={c.author?.display_name} size={28} />
                  <ThemedText type="smallBold">{c.author?.display_name}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {timeAgo(c.created_at)}
                  </ThemedText>
                </View>
                <ThemedText type="small">{c.body}</ThemedText>
              </View>
            ))
          ) : (
            <ThemedText type="small" themeColor="textSecondary">
              No comments yet.
            </ThemedText>
          )}
        </ScrollView>

        <View style={[styles.inputRow, { borderTopColor: theme.backgroundElement }]}>
          <View style={{ flex: 1 }}>
            <TextField
              placeholder="Add a comment…"
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={send}
            />
          </View>
          <Button title="Send" loading={createComment.isPending} onPress={send} />
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 12 },
  post: { gap: 8 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  commentsHeader: { marginTop: 8 },
  comment: { gap: 6, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  commentHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    padding: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
