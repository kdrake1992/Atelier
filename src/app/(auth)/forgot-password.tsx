import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  const reset = useResetPassword();
  const { control, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const onSubmit = (values: Values) => reset.mutate(values.email);

  return (
    <Screen center>
      <View style={styles.form}>
        <ThemedText type="subtitle">{t('auth.resetTitle')}</ThemedText>
        {reset.isSuccess ? (
          <ThemedText>{t('auth.resetSent')}</ThemedText>
        ) : (
          <>
            <ThemedText type="small">{t('auth.resetHelp')}</ThemedText>
            <Controller
              control={control}
              name="email"
              render={({ field }) => (
                <TextField
                  label={t('auth.email')}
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
            <Button
              title={t('auth.sendResetLink')}
              loading={reset.isPending}
              onPress={handleSubmit(onSubmit)}
            />
          </>
        )}
        <Link href="/login" style={styles.link}>
          <ThemedText type="linkPrimary">{t('auth.backToLogin')}</ThemedText>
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
