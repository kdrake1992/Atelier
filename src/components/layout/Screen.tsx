import { StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = ViewProps & {
  /** Apply horizontal padding (default true). */
  padded?: boolean;
  /** Center content vertically + horizontally (e.g. for auth screens). */
  center?: boolean;
  /** Respect the top safe-area inset (default true). */
  safeTop?: boolean;
};

export function Screen({
  children,
  style,
  padded = true,
  center = false,
  safeTop = true,
  ...rest
}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[styles.root, { backgroundColor: theme.background, paddingTop: safeTop ? insets.top : 0 }, style]}
      {...rest}>
      <View
        style={[
          styles.content,
          padded && styles.padded,
          center && styles.center,
        ]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  padded: { paddingHorizontal: 20 },
  center: { justifyContent: 'center' },
});
