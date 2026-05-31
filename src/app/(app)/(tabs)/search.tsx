import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { ThemedText } from '@/components/themed-text';

export default function SearchScreen() {
  return (
    <Screen safeTop={false}>
      <View style={styles.body}>
        <ThemedText type="subtitle">Search</ThemedText>
        <ThemedText type="small">Find other members by hobby, experience, and area (Milestone 4).</ThemedText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12, paddingTop: 16 },
});
