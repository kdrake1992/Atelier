import { Stack } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Segmented } from '@/components/ui/Segmented';
import { AUDIENCE_OPTIONS } from '@/features/profile/constants';
import { useUpdateSettings, useUserSettings, type UserSettings } from '@/features/settings/useSettings';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';

export default function PrivacySettingsScreen() {
  const theme = useTheme();
  const userId = useSessionStore((s) => s.session?.user?.id);
  const settings = useUserSettings(userId);
  const update = useUpdateSettings(userId);
  const s = settings.data;

  const set = (patch: Partial<UserSettings>) => update.mutate(patch);

  return (
    <>
      <Stack.Screen options={{ title: 'Privacy' }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
        {!s ? (
          <ActivityIndicator style={{ marginTop: 24 }} />
        ) : (
          <>
            <Field label="Who can see my profile">
              <Segmented options={AUDIENCE_OPTIONS} value={s.profile_visibility} onChange={(v) => set({ profile_visibility: v })} />
            </Field>
            <Field label="Who can message me">
              <Segmented options={AUDIENCE_OPTIONS} value={s.who_can_message} onChange={(v) => set({ who_can_message: v })} />
            </Field>
            <Field label="Who can follow me">
              <Segmented options={AUDIENCE_OPTIONS} value={s.who_can_follow} onChange={(v) => set({ who_can_follow: v })} />
            </Field>
            <Toggle label="Show me in search" value={s.show_in_search} onChange={(v) => set({ show_in_search: v })} />
            <Toggle label="Show my area on my profile" value={s.show_area} onChange={(v) => set({ show_area: v })} />
            <Toggle label="Show when I'm online" value={s.show_online} onChange={(v) => set({ show_online: v })} />
          </>
        )}
      </ScrollView>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      {children}
    </View>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.toggle}>
      <ThemedText>{label}</ThemedText>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 18 },
  field: { gap: 8 },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
