import { useMutation } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { signOut } from '@/features/auth/hooks/useAuthActions';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';

export default function AccountSettingsScreen() {
  const theme = useTheme();
  const userId = useSessionStore((s) => s.session?.user?.id);
  const [password, setPassword] = useState('');
  const [armed, setArmed] = useState<null | 'disable' | 'delete'>(null);

  const changePassword = useMutation({
    mutationFn: async (pw: string) => {
      const { error } = await supabase.auth.updateUser({ password: pw });
      if (error) throw error;
    },
    onSuccess: () => setPassword(''),
  });

  const setStatus = useMutation({
    mutationFn: async (status: 'disabled' | 'deleted') => {
      if (!userId) throw new Error('Not signed in');
      const { error } = await supabase.from('profiles').update({ account_status: status }).eq('id', userId);
      if (error) throw error;
      await signOut();
    },
  });

  return (
    <>
      <Stack.Screen options={{ title: 'Account & security' }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
        <View style={styles.section}>
          <ThemedText type="smallBold">Change password</ThemedText>
          <TextField
            placeholder="New password (min 8 characters)"
            secureTextEntry
            autoComplete="new-password"
            value={password}
            onChangeText={setPassword}
          />
          {changePassword.isError ? (
            <ThemedText type="small" style={styles.error}>
              {(changePassword.error as Error).message}
            </ThemedText>
          ) : null}
          {changePassword.isSuccess ? (
            <ThemedText type="small" style={{ color: '#30a46c' }}>
              Password updated.
            </ThemedText>
          ) : null}
          <Button
            title="Update password"
            loading={changePassword.isPending}
            disabled={password.length < 8}
            onPress={() => changePassword.mutate(password)}
          />
        </View>

        <View style={styles.section}>
          <ThemedText type="smallBold">Danger zone</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Disabling hides your profile from others; you can reactivate by logging back in.
            Deleting removes your profile from Atelier.
          </ThemedText>
          <Button
            title={armed === 'disable' ? 'Tap again to confirm disable' : 'Disable account'}
            variant="secondary"
            loading={setStatus.isPending && armed === 'disable'}
            onPress={() => (armed === 'disable' ? setStatus.mutate('disabled') : setArmed('disable'))}
          />
          <Button
            title={armed === 'delete' ? 'Tap again to confirm delete' : 'Delete account'}
            variant="secondary"
            loading={setStatus.isPending && armed === 'delete'}
            onPress={() => (armed === 'delete' ? setStatus.mutate('deleted') : setArmed('delete'))}
          />
          {setStatus.isError ? (
            <ThemedText type="small" style={styles.error}>
              {(setStatus.error as Error).message}
            </ThemedText>
          ) : null}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 24 },
  section: { gap: 10 },
  error: { color: '#e5484d' },
});
