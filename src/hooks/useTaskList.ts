import { useCallback, useMemo, useState } from 'react';
import { useTasksQuery } from '../features/tasks/useTasksQuery';
import { Task, TaskCounts, TaskSortMode, TaskStatusFilter } from '../types/task';
import { countTasks, filterTasks, sortTasks } from '../utils/task';

export interface UseTaskListResult {
  /** Запрос списка с учётом серверного фильтра по статусу. */
  listQuery: ReturnType<typeof useTasksQuery>;
  /** Все задачи пользователя (для счётчиков, прогресса и «Отменить»). */
  allTasks: Task[];
  visibleTasks: Task[];
  counts: TaskCounts;
  query: string;
  status: TaskStatusFilter;
  sortMode: TaskSortMode;
  isFiltering: boolean;
  setQuery: (query: string) => void;
  setStatus: (status: TaskStatusFilter) => void;
  setSortMode: (mode: TaskSortMode) => void;
  resetFilters: () => void;
}

/**
 * UI-состояние списка (поиск, сортировка, выбранный статус) + серверные данные из TanStack Query.
 * Статус фильтруется на сервере (GET /tasks?status=…) и входит в queryKey; поиск и сортировка (по приоритету или сроку сдачи) — на клиенте.
 */
export function useTaskList(): UseTaskListResult {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<TaskStatusFilter>('all');
  const [sortMode, setSortMode] = useState<TaskSortMode>('default');

  const listQuery = useTasksQuery(status);
  // Запрос без фильтра: при status = 'all' это та же запись кэша, лишнего запроса нет
  const allQuery = useTasksQuery('all');

  const allTasks = useMemo(() => allQuery.data ?? [], [allQuery.data]);
  const counts = useMemo(() => countTasks(allTasks), [allTasks]);

  const visibleTasks = useMemo(() => {
    const filtered = filterTasks(listQuery.data ?? [], { query, status: 'all' });
    return sortTasks(filtered, sortMode);
  }, [listQuery.data, query, sortMode]);

  const isFiltering = query.trim() !== '' || status !== 'all';

  const resetFilters = useCallback(() => {
    setQuery('');
    setStatus('all');
  }, []);

  return {
    listQuery,
    allTasks,
    visibleTasks,
    counts,
    query,
    status,
    sortMode,
    isFiltering,
    setQuery,
    setStatus,
    setSortMode,
    resetFilters,
  };
}
