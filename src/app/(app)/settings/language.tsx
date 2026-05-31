import { FlashList } from '@shopify/flash-list';
import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { setLanguage } from '@/lib/i18n';
import { LOCALES } from '@/lib/i18n/locales';

export default function LanguageScreen() {
  const theme = useTheme();
  const { t, i18n } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('language.title') }} />
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.help}>
          {t('language.help')}
        </ThemedText>
        <FlashList
          data={LOCALES}
          keyExtractor={(l) => l.code}
          ItemSeparatorComponent={() => (
            <View style={[styles.sep, { backgroundColor: theme.backgroundElement }]} />
          )}
          renderItem={({ item }) => {
            const active = i18n.language === item.code;
            return (
              <Pressable style={styles.row} onPress={() => setLanguage(item.code)}>
                <ThemedText>{item.label}</ThemedText>
                {active ? <ThemedText style={{ color: theme.tint }}>✓</ThemedText> : null}
              </Pressable>
            );
          }}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  help: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sep: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
});
