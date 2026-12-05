import { useLocalSearchParams } from 'expo-router';
import { useTaskQuery } from '../features/tasks/useTasksQuery';
import { TaskRouteParams } from '../types/navigation';

/** Загружает задачу с сервера по параметру маршрута `id` (GET /tasks/:id). */
export function useRouteTask() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  return useTaskQuery(id ? String(id) : undefined);
}
