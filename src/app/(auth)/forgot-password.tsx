import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';

import { Screen } from '@/components/layout/Screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useResetPassword } from '@/features/auth/hooks/useAuthActions';

const schema = z.object({ email: z.string().email('Enter a valid email') });
type Values = z.infer<typeof schema>;

export default function ForgotPasswordScreen() {
  const reset = useResetPassword();
  const { control, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const onSubmit = (values: Values) => reset.mutate(values.email);

  return (
    <Screen center>
      <View style={styles.form}>
        <ThemedText type="subtitle">Reset password</ThemedText>
        {reset.isSuccess ? (
          <ThemedText>Check your email for a reset link.</ThemedText>
        ) : (
          <>
            <ThemedText type="small">
              Enter your email and we&apos;ll send you a reset link.
            </ThemedText>
            <Controller
              control={control}
              name="email"
              render={({ field }) => (
                <TextField
                  label="Email"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={formState.errors.email?.message}
                />
              )}
            />
            {reset.isError ? (
              <ThemedText type="small" style={styles.error}>
                {(reset.error as Error).message}
              </ThemedText>
            ) : null}
            <Button title="Send reset link" loading={reset.isPending} onPress={handleSubmit(onSubmit)} />
          </>
        )}
        <Link href="/login" style={styles.link}>
          <ThemedText type="linkPrimary">Back to log in</ThemedText>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  error: { color: '#e5484d' },
  link: { marginTop: 4, textAlign: 'center' },
});
