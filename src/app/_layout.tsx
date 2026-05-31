import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, useColorScheme, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useOnboardingStatus } from '@/features/auth/hooks/useOnboardingStatus';
import { loadSavedLanguage } from '@/lib/i18n';
import { queryClient } from '@/lib/query/queryClient';
import { supabase } from '@/lib/supabase/client';
import { useSessionStore } from '@/stores/session';

// Mirror Supabase auth state into the session store (single source of truth for the gate).
function useAuthBootstrap() {
  const setSession = useSessionStore((s) => s.setSession);
  const setInitializing = useSessionStore((s) => s.setInitializing);
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      // Authorize the Realtime socket with the user's token so RLS-scoped
      // postgres_changes (chat) are actually delivered.
      supabase.realtime.setAuth(data.session?.access_token ?? null);
      setSession(data.session);
      setInitializing(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      supabase.realtime.setAuth(session?.access_token ?? null);
      setSession(session);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [setSession, setInitializing]);
}

// Redirect-based gate: no session -> (auth); session but no profile -> (onboarding);
// fully onboarded -> (app). Redirects (not conditional renders) keep deep links correct.
function useAuthGate() {
  const session = useSessionStore((s) => s.session);
  const initializing = useSessionStore((s) => s.initializing);
  const onboarding = useOnboardingStatus(session?.user?.id);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (initializing) return;
    const group = segments[0];

    if (!session) {
      if (group !== '(auth)') router.replace('/login');
      return;
    }
    if (onboarding.isLoading) return;
    const done = onboarding.data?.onboarding_complete === true;
    if (!done) {
      if (group !== '(onboarding)') router.replace('/create-profile');
      return;
    }
    if (group === '(auth)' || group === '(onboarding)') {
      router.replace('/');
    }
  }, [session, initializing, onboarding.isLoading, onboarding.data, segments, router]);
}

function RootNavigator() {
  useAuthBootstrap();
  useAuthGate();
  // Apply the saved language choice (overrides the device default) on start.
  useEffect(() => {
    loadSavedLanguage();
  }, []);
  const initializing = useSessionStore((s) => s.initializing);

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <RootNavigator />
            <StatusBar style="auto" />
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
