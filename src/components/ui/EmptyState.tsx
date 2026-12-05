import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { fontSize, spacing } from '../../theme/spacing';
import AppButton from './AppButton';

interface Props {
  title: string;
  description?: string;
  /** Иконка (эмодзи или символ). */
  icon?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ title, description, icon, actionLabel, onAction }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {description ? (
        <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <AppButton label={actionLabel} onPress={onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: spacing.lg, gap: spacing.sm },
  icon: { fontSize: 40 },
  title: { fontSize: fontSize.lg, fontWeight: '700', textAlign: 'center' },
  description: { fontSize: fontSize.md, lineHeight: 21, textAlign: 'center' },
  action: { alignSelf: 'stretch', marginTop: spacing.sm },
});
