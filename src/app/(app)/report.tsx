import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useReport, type ReportTarget } from '@/features/moderation/useModeration';
import { useTheme } from '@/hooks/use-theme';

const REASONS = [
  'Harassment or bullying',
  'Spam or scam',
  'Inappropriate content',
  'Hate speech',
  'Impersonation',
  'Other',
];

export default function ReportScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { type, id, label } = useLocalSearchParams<{
    type: ReportTarget;
    id: string;
    label?: string;
  }>();
  const report = useReport();
  const [reason, setReason] = useState<string | null>(null);
  const [details, setDetails] = useState('');

  function submit() {
    if (!reason) return;
    report.mutate(
      { targetType: type, targetId: id, reason, details },
      { onSuccess: () => router.back() },
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Report' }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
        <ThemedText type="subtitle">Report {label ?? type}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Tell us what&apos;s wrong — our team reviews reports.
        </ThemedText>
        {REASONS.map((r) => (
          <Pressable
            key={r}
            onPress={() => setReason(r)}
            style={[
              styles.reason,
              { backgroundColor: reason === r ? '#3c87f7' : theme.backgroundElement },
            ]}>
            <ThemedText style={{ color: reason === r ? '#fff' : theme.text }}>{r}</ThemedText>
          </Pressable>
        ))}
        <TextField
          placeholder="Add details (optional)"
          multiline
          numberOfLines={3}
          value={details}
          onChangeText={setDetails}
          style={styles.details}
        />
        {report.isError ? (
          <ThemedText type="small" style={{ color: '#e5484d' }}>
            {(report.error as Error).message}
          </ThemedText>
        ) : null}
        <Button title="Submit report" loading={report.isPending} disabled={!reason} onPress={submit} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 10 },
  reason: { padding: 14, borderRadius: 12 },
  details: { height: 90, paddingTop: 12, textAlignVertical: 'top' },
});
