import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { useSetSubscription } from '@/features/billing/useSubscription';
import { useMyProfile } from '@/features/profile/hooks/useMyProfile';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';

export default function UpgradeScreen() {
  const theme = useTheme();
  const userId = useSessionStore((s) => s.session?.user?.id);
  const { data: profile } = useMyProfile(userId);
  const setSub = useSetSubscription(userId);
  const isPaid = !!profile && profile.tier !== 'free';

  return (
    <>
      <Stack.Screen options={{ title: 'Atelier Plus' }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
        <ThemedText type="subtitle">Atelier Plus</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          You&apos;re on the {profile?.tier ?? '…'} plan.
        </ThemedText>

        <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="smallBold">Free</ThemedText>
          <ThemedText type="small">• 1–2 hobbies</ThemedText>
          <ThemedText type="small">• Full boards, chat, and search</ThemedText>
        </View>
        <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="smallBold">Plus</ThemedText>
          <ThemedText type="small">• Up to 10 hobbies</ThemedText>
          <ThemedText type="small">• Everything in Free</ThemedText>
        </View>

        <ThemedText type="small" themeColor="textSecondary">
          Billing isn&apos;t wired up in this build — this is a developer upgrade button.
          Production would use in-app purchase (mobile) / Stripe (web).
        </ThemedText>

        {setSub.isError ? (
          <ThemedText type="small" style={{ color: '#e5484d' }}>
            {(setSub.error as Error).message}
          </ThemedText>
        ) : null}

        {isPaid ? (
          <Button
            title="Downgrade to Free"
            variant="secondary"
            loading={setSub.isPending}
            onPress={() => setSub.mutate('free')}
          />
        ) : (
          <Button
            title="Upgrade to Plus (dev)"
            loading={setSub.isPending}
            onPress={() => setSub.mutate('plus')}
          />
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 14 },
  card: { borderRadius: 12, padding: 16, gap: 6 },
});
