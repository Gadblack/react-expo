import { Stack } from 'expo-router';
import React from 'react';
import { ApiError } from '../../api/client';
import EmptyState from '../ui/EmptyState';
import LoadingState from '../ui/LoadingState';
import Screen from '../ui/Screen';
import TaskNotFound from './TaskNotFound';

interface Props {
  /** Загрузка идёт впервые (данных ещё нет). */
  isPending: boolean;
  /** Ошибка запроса одной задачи; 404 показывается как «Задача не найдена». */
  error: Error | null;
  onRetry: () => void;
}

/**
 * Состояния экрана задачи, пока самой задачи нет: загрузка, «не найдена» (404) и ошибка API.
 * Общий компонент для экранов деталей и редактирования.
 */
export default function TaskQueryFallback({ isPending, error, onRetry }: Props) {
  if (isPending) return <LoadingState />;

  if (error instanceof ApiError && error.status === 404) {
    return (
      <>
        <Stack.Screen options={{ title: 'Задача не найдена' }} />
        <TaskNotFound />
      </>
    );
  }

  return (
    <Screen>
      <EmptyState
        icon="⚠️"
        title="Не удалось загрузить задачу"
        description={error?.message ?? 'Попробуйте ещё раз.'}
        actionLabel="Повторить"
        onAction={onRetry}
      />
    </Screen>
  );
}
