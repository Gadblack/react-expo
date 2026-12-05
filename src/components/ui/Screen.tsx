import React from 'react';
import { ScrollView, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';

interface Props {
  children: React.ReactNode;
  /** Оборачивает содержимое в ScrollView (для форм и деталей). */
  scroll?: boolean;
  /** Общие отступы. Для экрана со списком отключается: отступы задаёт сам список. */
  padded?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

/** Базовый контейнер экрана: безопасная область, фон темы и общие отступы. */
export default function Screen({ children, scroll = false, padded = true, contentStyle }: Props) {
  const { colors } = useTheme();
  const paddingStyle = padded ? styles.padded : undefined;

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={[styles.root, { backgroundColor: colors.background }]}
    >
      {scroll ? (
        <ScrollView
          contentContainerStyle={[paddingStyle, contentStyle]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.root, paddingStyle, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  padded: { padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.md },
});
