import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useToggleLike } from '@/features/feed/hooks/useFeedMutations';
import { Avatar } from '@/features/profile/components/Avatar';
import { useTheme } from '@/hooks/use-theme';
import { publicUrl } from '@/lib/supabase/storage';
import { timeAgo } from '@/utils/time';
import type { FeedPost } from '../types';

export function FeedPostCard({ post }: { post: FeedPost }) {
  const theme = useTheme();
  const router = useRouter();
  const toggleLike = useToggleLike();
  const imageUrl = publicUrl('post-images', post.image_paths?.[0]);

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      <Pressable
        style={styles.header}
        onPress={() => post.author && router.push(`/user/${post.author.username}`)}>
        <Avatar path={post.author?.avatar_path} name={post.author?.display_name} size={40} />
        <View>
          <ThemedText type="smallBold">{post.author?.display_name ?? 'Unknown'}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            @{post.author?.username} · {timeAgo(post.created_at)}
          </ThemedText>
        </View>
      </Pressable>

      {post.body ? <ThemedText>{post.body}</ThemedText> : null}
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.image} contentFit="cover" transition={150} />
      ) : null}

      <View style={styles.actions}>
        <Pressable
          style={styles.action}
          onPress={() => toggleLike.mutate({ postId: post.id, like: !post.liked_by_me })}>
          <ThemedText style={{ color: post.liked_by_me ? '#e5484d' : theme.textSecondary }}>
            {post.liked_by_me ? '♥' : '♡'} {post.like_count}
          </ThemedText>
        </Pressable>
        <Pressable style={styles.action} onPress={() => router.push(`/post/${post.id}`)}>
          <ThemedText themeColor="textSecondary">💬 {post.comment_count}</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, padding: 14, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  image: { width: '100%', aspectRatio: 1, borderRadius: 12 },
  actions: { flexDirection: 'row', gap: 20 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
