import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { fontSize, radius, spacing } from '../../theme/spacing';
import { PRIORITY_LABELS, STATUS_LABELS, Task } from '../../types/task';
import { isTaskOverdue } from '../../utils/task';

interface Row {
  label: string;
  value: string;
  color?: string;
}

export default function TaskDetailsCard({ task }: { task: Task }) {
  const { colors } = useTheme();
  const overdue = isTaskOverdue(task);

  const rows: Row[] = [
    { label: 'Предмет', value: task.subject },
    { label: 'Приоритет', value: PRIORITY_LABELS[task.priority], color: colors.priority[task.priority] },
    { label: 'Статус', value: STATUS_LABELS[task.status] },
  ];
  if (task.description) {
    rows.push({ label: 'Описание', value: task.description });
  }
  if (task.dueDate) {
    rows.push({
      label: 'Срок сдачи',
      value: overdue ? `${task.dueDate} (просрочено)` : task.dueDate,
      color: overdue ? colors.danger : undefined,
    });
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <Text style={[styles.rowLabel, { color: colors.textMuted }]}>{row.label}</Text>
          <Text style={[styles.rowValue, { color: row.color ?? colors.text }]}>{row.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1, gap: 12 },
  title: { fontSize: fontSize.xl, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  rowLabel: { fontSize: 14 },
  rowValue: { fontSize: fontSize.md, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
});
