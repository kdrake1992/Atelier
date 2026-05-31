import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/features/profile/components/Avatar';
import { useTheme } from '@/hooks/use-theme';
import { timeAgo } from '@/utils/time';
import type { BoardPost } from '../types';

export function PostCard({ post }: { post: BoardPost }) {
  const theme = useTheme();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(`/post/${post.id}`)}
      style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.header}>
        <Avatar path={post.author?.avatar_path} name={post.author?.display_name} size={36} />
        <View style={{ flex: 1 }}>
          <ThemedText type="smallBold">{post.author?.display_name ?? 'Unknown'}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            @{post.author?.username} · {timeAgo(post.created_at)}
          </ThemedText>
        </View>
        {post.section?.name ? (
          <View style={[styles.tag, { backgroundColor: theme.backgroundSelected }]}>
            <ThemedText type="small">{post.section.name}</ThemedText>
          </View>
        ) : null}
      </View>
      {post.body ? <ThemedText numberOfLines={4}>{post.body}</ThemedText> : null}
      <ThemedText type="small" themeColor="textSecondary">
        {post.comment_count} comment{post.comment_count === 1 ? '' : 's'}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, padding: 14, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tag: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
});
