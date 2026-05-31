import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { signOut } from '@/features/auth/hooks/useAuthActions';
import { useTheme } from '@/hooks/use-theme';

export default function SettingsIndexScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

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
      <Stack.Screen options={{ title: t('settings.title') }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
        <Row label={t('settings.myHobbies')} href="/settings/hobbies" />
        <Row label={t('settings.atelierPlus')} href="/settings/upgrade" />
        <Row label={t('settings.language')} href="/settings/language" />
        <Row label={t('settings.privacy')} href="/settings/privacy" />
        <Row label={t('settings.blockedUsers')} href="/settings/blocked" />
        <Row label={t('settings.account')} href="/settings/account" />
        <View style={styles.spacer} />
        <Button title={t('common.logout')} variant="secondary" onPress={() => signOut()} />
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
