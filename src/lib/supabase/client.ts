import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import { env } from '../env';
import type { Database } from './database.types';

// One Supabase client for native + web. AsyncStorage works on both (localStorage on
// web), and reliably holds the session (SecureStore's ~2KB limit can't fit a JWT session).
export const supabase = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    // On web, parse the session from the URL (magic-link / OAuth callbacks).
    detectSessionInUrl: Platform.OS === 'web',
  },
});
