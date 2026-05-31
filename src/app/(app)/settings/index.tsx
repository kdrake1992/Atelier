import { Stack, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { signOut } from '@/features/auth/hooks/useAuthActions';
import { useTheme } from '@/hooks/use-theme';

export default function SettingsIndexScreen() {
  const theme = useTheme();
  const router = useRouter();

  const Row = ({ label, href }: { label: string; href: string }) => (
    <Pressable
      onPress={() => router.push(href)}
      style={[styles.row, { backgroundColor: theme.backgroundElement }]}>
      <ThemedText>{label}</ThemedText>
      <ThemedText themeColor="textSecondary">›</ThemedText>
    </Pressable>
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Settings' }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
        <Row label="My hobbies" href="/settings/hobbies" />
        <Row label="Atelier Plus" href="/settings/upgrade" />
        <Row label="Privacy" href="/settings/privacy" />
        <Row label="Blocked users" href="/settings/blocked" />
        <Row label="Account & security" href="/settings/account" />
        <View style={styles.spacer} />
        <Button title="Log out" variant="secondary" onPress={() => signOut()} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
  },
  spacer: { height: 12 },
});
