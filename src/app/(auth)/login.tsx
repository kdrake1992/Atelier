import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useSignIn } from '@/features/auth/hooks/useAuthActions';
import { loginSchema, type LoginValues } from '@/features/auth/schemas';

export default function LoginScreen() {
  const signIn = useSignIn();
  const { control, handleSubmit, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = (values: LoginValues) => signIn.mutate(values);

  return (
    <Screen center>
      <View style={styles.form}>
        <ThemedText type="title" style={styles.brand}>
          Atelier
        </ThemedText>
        <ThemedText type="subtitle">Welcome back</ThemedText>

        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <TextField
              label="Email"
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
              label="Password"
              secureTextEntry
              autoComplete="current-password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={formState.errors.password?.message}
            />
          )}
        />

        {signIn.isError ? (
          <ThemedText type="small" style={styles.error}>
            {(signIn.error as Error).message}
          </ThemedText>
        ) : null}

        <Button title="Log in" loading={signIn.isPending} onPress={handleSubmit(onSubmit)} />

        <View style={styles.links}>
          <Link href="/signup">
            <ThemedText type="linkPrimary">Create account</ThemedText>
          </Link>
          <Link href="/forgot-password">
            <ThemedText type="link">Forgot password?</ThemedText>
          </Link>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  brand: { textAlign: 'center', marginBottom: 8 },
  error: { color: '#e5484d' },
  links: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
});
