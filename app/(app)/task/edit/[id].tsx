import { router } from 'expo-router';
import React from 'react';
import Screen from '../../../../src/components/ui/Screen';
import TaskForm from '../../../../src/components/task/TaskForm';
import TaskQueryFallback from '../../../../src/components/task/TaskQueryFallback';
import { useUpdateTaskMutation } from '../../../../src/features/tasks/useTasksQuery';
import { useRouteTask } from '../../../../src/hooks/useRouteTask';
import { TaskFormValues } from '../../../../src/types/task';

export default function EditTaskScreen() {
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

  const handleSubmit = async (values: TaskFormValues) => {
    if (updateMutation.isPending) return;
    try {
      await updateMutation.mutateAsync({ id: task.id, input: values });
    } catch {
      return; // сообщение показывает форма (updateMutation.error)
    }
    router.back(); // возвращаемся на экран деталей, сохраняя историю переходов
  };

  return (
    <Screen scroll>
      {/* Та же форма, что и при создании: передаём начальные значения и обработчик сохранения */}
      <TaskForm
        initialValues={{
          title: task.title,
          subject: task.subject,
          priority: task.priority,
          dueDate: task.dueDate,
          description: task.description,
        }}
        submitLabel="Сохранить изменения"
        onSubmit={handleSubmit}
        isSubmitting={updateMutation.isPending}
        submitError={updateMutation.error?.message ?? null}
      />
    </Screen>
  );
}
