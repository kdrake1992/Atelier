import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { publicUrl } from '@/lib/supabase/storage';

type Props = { path?: string | null; name?: string | null; size?: number };

export function Avatar({ path, name, size = 72 }: Props) {
  const url = publicUrl('avatars', path);
  const initial = (name?.trim()?.[0] ?? '?').toUpperCase();
  const radius = size / 2;

  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={{ width: size, height: size, borderRadius: radius }}
        contentFit="cover"
        transition={150}
      />
    );
  }
  return (
    <View style={[styles.fallback, { width: size, height: size, borderRadius: radius }]}>
      <ThemedText style={{ color: '#fff', fontSize: size * 0.4, fontWeight: '700' }}>
        {initial}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { backgroundColor: '#3c87f7', alignItems: 'center', justifyContent: 'center' },
});
