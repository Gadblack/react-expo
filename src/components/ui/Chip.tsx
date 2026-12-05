import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { fontSize, radius, spacing } from '../../theme/spacing';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Цвет выделения; по умолчанию — основной цвет темы. */
  tint?: string;
  /** Растянуть на равные доли строки. */
  grow?: boolean;
}

export default function Chip({ label, selected, onPress, tint, grow = false }: Props) {
  const { colors } = useTheme();
  const accent = tint ?? colors.primary;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        grow && styles.grow,
        { borderColor: selected ? accent : colors.border },
        selected && { backgroundColor: accent },
      ]}
    >
      <Text style={[styles.label, { color: selected ? colors.card : colors.textSecondary }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    paddingVertical: spacing.sm + 1,
    paddingHorizontal: spacing.md - 2,
    borderRadius: radius.sm + 2,
    borderWidth: 1.5,
  },
  grow: { flex: 1 },
  label: { fontSize: 14, fontWeight: '600' },
});
