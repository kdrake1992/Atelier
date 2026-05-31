import { Stack } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { useBlockedUsers, useToggleBlock } from '@/features/moderation/useModeration';
import { Avatar } from '@/features/profile/components/Avatar';
import { useTheme } from '@/hooks/use-theme';

export default function BlockedUsersScreen() {
  const theme = useTheme();
  const blocked = useBlockedUsers();
  const toggleBlock = useToggleBlock();

  return (
    <>
      <Stack.Screen options={{ title: 'Blocked users' }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
        {blocked.isLoading ? (
          <ActivityIndicator style={{ marginTop: 24 }} />
        ) : !blocked.data?.length ? (
          <ThemedText type="small" themeColor="textSecondary">
            You haven&apos;t blocked anyone.
          </ThemedText>
        ) : (
          blocked.data.map((u) => (
            <View key={u.id} style={styles.row}>
              <View style={styles.user}>
                <Avatar path={u.avatar_path} name={u.display_name} size={40} />
                <View>
                  <ThemedText type="smallBold">{u.display_name}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    @{u.username}
                  </ThemedText>
                </View>
              </View>
              <Button
                title="Unblock"
                variant="secondary"
                loading={toggleBlock.isPending}
                onPress={() => toggleBlock.mutate({ targetId: u.id, block: false })}
              />
            </View>
          ))
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  user: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
});
