import { router } from 'expo-router';
import React from 'react';
import { Alert } from 'react-native';
import AppButton from '../../../src/components/ui/AppButton';
import Screen from '../../../src/components/ui/Screen';
import TaskDetailsCard from '../../../src/components/task/TaskDetailsCard';
import TaskQueryFallback from '../../../src/components/task/TaskQueryFallback';
import { useUpdateTaskMutation } from '../../../src/features/tasks/useTasksQuery';
import { useRouteTask } from '../../../src/hooks/useRouteTask';
import { toggleStatus } from '../../../src/utils/task';

export default function TaskDetailsScreen() {
  const taskQuery = useRouteTask();
  const updateMutation = useUpdateTaskMutation();
  const task = taskQuery.data;

  if (!task) {
    return (
      <TaskQueryFallback
        isPending={taskQuery.isPending}
        error={taskQuery.error}
        onRetry={() => void taskQuery.refetch()}
      />
    );
  }

  const handleToggle = () => {
    if (updateMutation.isPending) return;
    updateMutation.mutate(
      { id: task.id, input: { status: toggleStatus(task.status) } },
      { onError: (error) => Alert.alert('Не удалось изменить статус', error.message) },
    );
  };

  const toggleLabel = updateMutation.isPending
    ? 'Сохранение…'
    : task.status === 'completed'
      ? 'Вернуть в работу'
      : 'Отметить выполненной';

  return (
    <Screen scroll>
      <TaskDetailsCard task={task} />
      <AppButton label={toggleLabel} onPress={handleToggle} disabled={updateMutation.isPending} />
      <AppButton
        label="Редактировать"
        variant="secondary"
        onPress={() => router.push({ pathname: '/task/edit/[id]', params: { id: task.id } })}
        disabled={updateMutation.isPending}
      />
    </Screen>
  );
}
