import { useCallback, useEffect, useRef, useState } from 'react';
import { UNDO_TIMEOUT_MS } from '../animations/motion';
import {
  useDeleteTaskMutation,
  useRestoreTaskMutation,
} from '../features/tasks/useTasksQuery';
import { Task } from '../types/task';

export interface UseUndoDeleteResult {
  /** Последняя удалённая запись, пока доступна отмена; иначе null. */
  deletedTask: Task | null;
  /** true, пока идёт запрос на удаление. */
  isDeleting: boolean;
  /** true, пока идёт восстановление. */
  isRestoring: boolean;
  /** Удаляет задачу на сервере и после успеха открывает окно отмены. */
  deleteWithUndo: (id: string) => void;
  /** Создаёт удалённую задачу заново (на сервере у неё будет новый id). */
  undoDelete: () => void;
}

/**
 * «Отменить» после удаления (доп. задание ЛР №5), перенесённое на серверные мутации.
 * Задача удаляется на сервере сразу; «Отменить» создаёт её заново через POST /tasks.
 */
export function useUndoDelete(
  tasks: readonly Task[],
  onError: (message: string) => void,
): UseUndoDeleteResult {
  const deleteMutation = useDeleteTaskMutation();
  const restoreMutation = useRestoreTaskMutation();
  const [deleted, setDeleted] = useState<Task | null>(null);

  const tasksRef = useRef(tasks);
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  const deleteMutate = deleteMutation.mutate;
  const deletePending = deleteMutation.isPending;

  const deleteWithUndo = useCallback(
    (id: string) => {
      if (deletePending) return;
      const task = tasksRef.current.find((item) => item.id === id);
      deleteMutate(id, {
        onSuccess: () => {
          if (task) setDeleted(task);
        },
        onError: (error) => onError(error.message),
      });
    },
    [deleteMutate, deletePending, onError],
  );

  const restoreMutate = restoreMutation.mutate;
  const restorePending = restoreMutation.isPending;

  const undoDelete = useCallback(() => {
    if (!deleted || restorePending) return;
    restoreMutate(deleted, {
      onSuccess: () => setDeleted(null),
      onError: (error) => onError(error.message),
    });
  }, [deleted, restoreMutate, restorePending, onError]);

  useEffect(() => {
    if (!deleted) return;
    const timer = setTimeout(() => setDeleted(null), UNDO_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [deleted]);

  return {
    deletedTask: deleted,
    isDeleting: deletePending,
    isRestoring: restorePending,
    deleteWithUndo,
    undoDelete,
  };
}
