import { FlashList } from '@shopify/flash-list';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useCreateGroup } from '@/features/chat/hooks/useGroupActions';
import { Avatar } from '@/features/profile/components/Avatar';
import { useFollowList } from '@/features/profile/hooks/useFollowList';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';

export default function NewGroupScreen() {
  const theme = useTheme();
  const router = useRouter();
  const myId = useSessionStore((s) => s.session?.user?.id);
  const following = useFollowList(myId, 'following');
  const createGroup = useCreateGroup();

  const [title, setTitle] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function create() {
    if (selected.size < 1) return;
    const id = await createGroup.mutateAsync({
      title: title.trim(),
      memberIds: Array.from(selected),
    });
    router.replace(`/chat/${id}`);
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'New group' }} />
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <View style={styles.head}>
          <TextField
            label="Group name (optional)"
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Sunday Climbers"
          />
          <ThemedText type="smallBold">Add members ({selected.size})</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Pick from people you follow.
          </ThemedText>
        </View>

        <FlashList
          data={following.data ?? []}
          keyExtractor={(u) => u.id}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => {
            const on = selected.has(item.id);
            return (
              <Pressable style={styles.row} onPress={() => toggle(item.id)}>
                <Avatar path={item.avatar_path} name={item.display_name} size={40} />
                <View style={{ flex: 1 }}>
                  <ThemedText type="smallBold">{item.display_name}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    @{item.username}
                  </ThemedText>
                </View>
                <View
                  style={[
                    styles.check,
                    {
                      borderColor: on ? '#3c87f7' : theme.textSecondary,
                      backgroundColor: on ? '#3c87f7' : 'transparent',
                    },
                  ]}>
                  {on ? <ThemedText style={{ color: '#fff' }}>✓</ThemedText> : null}
                </View>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            following.isLoading ? (
              <ActivityIndicator style={{ marginTop: 24 }} />
            ) : (
              <ThemedText type="small" themeColor="textSecondary" style={styles.empty}>
                Follow some people first to add them to a group.
              </ThemedText>
            )
          }
        />

        <View style={styles.footer}>
          <Button
            title={`Create group${selected.size ? ` (${selected.size})` : ''}`}
            loading={createGroup.isPending}
            disabled={selected.size < 1}
            onPress={create}
          />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  head: { padding: 16, gap: 8 },
  list: { paddingHorizontal: 16, paddingBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { textAlign: 'center', marginTop: 24 },
  footer: { padding: 16, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#8884' },
});
