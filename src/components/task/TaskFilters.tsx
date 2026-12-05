import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../../theme/spacing';
import { TaskSortMode, TaskStatusFilter } from '../../types/task';
import AppInput from '../ui/AppInput';
import Chip from '../ui/Chip';

const STATUS_OPTIONS: { value: TaskStatusFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'В работе' },
  { value: 'completed', label: 'Выполнено' },
];

const SORT_OPTIONS: { value: TaskSortMode; label: string }[] = [
  { value: 'default', label: 'Как добавлено' },
  { value: 'priority', label: 'Сначала важные' },
  { value: 'deadline', label: 'По сроку сдачи' },
];

interface Props {
  query: string;
  onQueryChange: (query: string) => void;
  status: TaskStatusFilter;
  onStatusChange: (status: TaskStatusFilter) => void;
  sortMode: TaskSortMode;
  onSortModeChange: (mode: TaskSortMode) => void;
}

export default function TaskFilters({
  query,
  onQueryChange,
  status,
  onStatusChange,
  sortMode,
  onSortModeChange,
}: Props) {
  return (
    <View style={styles.container}>
      <AppInput
        value={query}
        onChangeText={onQueryChange}
        placeholder="Поиск по названию или предмету"
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
      />
      <View style={styles.row}>
        {STATUS_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={status === option.value}
            onPress={() => onStatusChange(option.value)}
          />
        ))}
      </View>
      <View style={styles.row}>
        {SORT_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={sortMode === option.value}
            onPress={() => onSortModeChange(option.value)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
