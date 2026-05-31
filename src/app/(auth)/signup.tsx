import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useSignUp } from '@/features/auth/hooks/useAuthActions';
import { signupSchema, type SignupValues } from '@/features/auth/schemas';

export default function SignupScreen() {
  const { t } = useTranslation();
  const signUp = useSignUp();
  const { control, handleSubmit, formState } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: '', password: '', confirm: '' },
  });

  // On success, onAuthStateChange fires; the root gate routes to create-profile.
  const onSubmit = (values: SignupValues) =>
    signUp.mutate({ email: values.email, password: values.password });

  return (
    <Screen center>
      <View style={styles.form}>
        <ThemedText type="subtitle">{t('auth.signupTitle')}</ThemedText>
        <ThemedText type="small">{t('auth.ageNotice')}</ThemedText>

        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <TextField
              label={t('auth.email')}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={formState.errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <TextField
              label={t('auth.password')}
              secureTextEntry
              autoComplete="new-password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={formState.errors.password?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="confirm"
          render={({ field }) => (
            <TextField
              label={t('auth.confirmPassword')}
              secureTextEntry
              autoComplete="new-password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={formState.errors.confirm?.message}
            />
          )}
        />

        {signUp.isError ? (
          <ThemedText type="small" style={styles.error}>
            {(signUp.error as Error).message}
          </ThemedText>
        ) : null}

        <Button
          title={t('auth.createAccount')}
          loading={signUp.isPending}
          onPress={handleSubmit(onSubmit)}
        />

        <Link href="/login" style={styles.link}>
          <ThemedText type="linkPrimary">{t('auth.alreadyHaveAccount')}</ThemedText>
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
