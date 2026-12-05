import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { fontSize, spacing } from '../../theme/spacing';
import { PRIORITIES, PRIORITY_LABELS, TaskPriority } from '../../types/task';
import Chip from '../ui/Chip';

interface Props {
  value: TaskPriority;
  onChange: (priority: TaskPriority) => void;
}

export default function PriorityPicker({ value, onChange }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>Приоритет</Text>
      <View style={styles.row}>
        {PRIORITIES.map((priority) => (
          <Chip
            key={priority}
            grow
            label={PRIORITY_LABELS[priority]}
            selected={value === priority}
            tint={colors.priority[priority]}
            onPress={() => onChange(priority)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs + 2 },
  label: { fontSize: fontSize.sm, fontWeight: '600' },
  row: { flexDirection: 'row', gap: spacing.sm },
});
