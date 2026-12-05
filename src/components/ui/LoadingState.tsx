import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

/** Индикатор первой загрузки данных. */
export default function LoadingState() {
  const { colors } = useTheme();
  return (
    <View style={styles.center} accessibilityLabel="Загрузка">
      <ActivityIndicator size="large" color={colors.textMuted} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
});
