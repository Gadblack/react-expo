import { router, Stack } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  ListRenderItemInfo,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';
import EmptyState from '../../src/components/ui/EmptyState';
import AppButton from '../../src/components/ui/AppButton';
import LoadingState from '../../src/components/ui/LoadingState';
import Screen from '../../src/components/ui/Screen';
import ProgressBar from '../../src/components/task/ProgressBar';
import TaskCard from '../../src/components/task/TaskCard';
import UndoBar from '../../src/components/task/UndoBar';
import TaskFilters from '../../src/components/task/TaskFilters';
import { useTheme } from '../../src/context/ThemeContext';
import { listLayout } from '../../src/animations/motion';
import { useTaskList } from '../../src/hooks/useTaskList';
import { useUpdateTaskMutation } from '../../src/features/tasks/useTasksQuery';
import { useUndoDelete } from '../../src/hooks/useUndoDelete';
import { fontSize, spacing } from '../../src/theme/spacing';
import { Task } from '../../src/types/task';
import { toggleStatus } from '../../src/utils/task';

export default function TaskListScreen() {
  const { colors } = useTheme();
  const list = useTaskList();
  const { listQuery } = list;
  const updateMutation = useUpdateTaskMutation();
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);

  const showError = useCallback(
    (message: string) => Alert.alert('Не удалось выполнить операцию', message),
    [],
  );
  // Удаление с возможностью отмены в течение 5 секунд (доп. задание ЛР №5), теперь через сервер
  const { deletedTask, isDeleting, isRestoring, deleteWithUndo, undoDelete } = useUndoDelete(
    list.allTasks,
    showError,
  );

  const handleToggle = useCallback(
    (id: string) => {
      const task = list.allTasks.find((item) => item.id === id);
      if (!task || updateMutation.isPending) return;
      updateMutation.mutate(
        { id, input: { status: toggleStatus(task.status) } },
        { onError: (error) => showError(error.message) },
      );
    },
    [list.allTasks, updateMutation, showError],
  );

  // Pull-to-refresh: собственный флаг, чтобы фоновое обновление после мутаций не крутило индикатор
  const handleRefresh = useCallback(async () => {
    setIsPullRefreshing(true);
    try {
      await listQuery.refetch();
    } finally {
      setIsPullRefreshing(false);
    }
  }, [listQuery]);

  const busyLabel = isDeleting
    ? 'Удаление…'
    : isRestoring
      ? 'Восстановление…'
      : updateMutation.isPending
        ? 'Сохранение…'
        : null;

  const openTask = (id: string) => router.push({ pathname: '/task/[id]', params: { id } });
  const openEdit = (id: string) => router.push({ pathname: '/task/edit/[id]', params: { id } });
  const openNewTask = () => router.push('/task/new');

  const emptyState =
    list.counts.total === 0 && !list.isFiltering ? (
      <EmptyState
        icon="📝"
        title="Список пока пуст"
        description="Нажмите «Добавить задачу», чтобы создать первую."
        actionLabel="Добавить задачу"
        onAction={openNewTask}
      />
    ) : (
      <EmptyState
        icon="🔍"
        title="Ничего не найдено"
        description="Измените запрос или сбросьте фильтры."
        actionLabel="Сбросить фильтры"
        onAction={list.resetFilters}
      />
    );

  return (
    <Screen padded={false}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push('/settings')} hitSlop={8}>
              <Text style={[styles.headerLink, { color: colors.primary }]}>Настройки</Text>
            </Pressable>
          ),
        }}
      />
      {listQuery.isPending ? (
        <LoadingState />
      ) : listQuery.isError && !listQuery.data ? (
        <View style={styles.fullError}>
          <EmptyState
            icon="⚠️"
            title="Не удалось загрузить задачи"
            description={listQuery.error.message}
            actionLabel="Повторить"
            onAction={() => void listQuery.refetch()}
          />
        </View>
      ) : (
        <>
        {/* skipEntering: при первом показе экрана карточки не «въезжают» все разом */}
        <LayoutAnimationConfig skipEntering>
          <Animated.FlatList
            data={list.visibleTasks}
            refreshControl={
              <RefreshControl
                refreshing={isPullRefreshing}
                onRefresh={() => void handleRefresh()}
                tintColor={colors.textMuted}
              />
            }
            keyExtractor={(item: Task) => item.id}
            renderItem={({ item }: ListRenderItemInfo<Task>) => (
              <TaskCard
                task={item}
                // В детали передаём только идентификатор
                onPress={openTask}
                onToggle={handleToggle}
                // Вызывается только после подтверждения в Alert
                onDelete={deleteWithUndo}
                onEdit={openEdit}
              />
            )}
            // Плавное перемещение соседних карточек при добавлении, удалении и раскрытии
            itemLayoutAnimation={listLayout}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
            ListHeaderComponent={
              <View style={styles.header}>
                <ProgressBar completed={list.counts.completed} total={list.counts.total} />
                <AppButton label="Добавить задачу" onPress={openNewTask} />
                {busyLabel ? (
                  <Text style={[styles.busy, { color: colors.textSecondary }]}>{busyLabel}</Text>
                ) : null}
                {listQuery.isError ? (
                  <View style={[styles.errorBanner, { borderColor: colors.danger }]}>
                    <Text style={[styles.errorText, { color: colors.danger }]}>
                      Не удалось обновить список: {listQuery.error.message}
                    </Text>
                    <AppButton
                      label="Повторить"
                      variant="secondary"
                      onPress={() => void listQuery.refetch()}
                    />
                  </View>
                ) : null}
                {(list.counts.total > 0 || list.isFiltering) && (
                  <TaskFilters
                    query={list.query}
                    onQueryChange={list.setQuery}
                    status={list.status}
                    onStatusChange={list.setStatus}
                    sortMode={list.sortMode}
                    onSortModeChange={list.setSortMode}
                  />
                )}
              </View>
            }
            ListEmptyComponent={emptyState}
          />
        </LayoutAnimationConfig>
        </>
      )}
      {deletedTask && (
        <UndoBar key={deletedTask.id} title={deletedTask.title} onUndo={undoDelete} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Нижний отступ с запасом под плашку «Отменить», чтобы она не закрывала последнюю карточку
  content: { padding: spacing.md, paddingBottom: 96 },
  header: { marginBottom: 14, gap: 12 },
  busy: { fontSize: fontSize.sm, fontWeight: '600' },
  errorBanner: { borderWidth: 1, borderRadius: 10, padding: spacing.sm + 2, gap: spacing.sm },
  errorText: { fontSize: fontSize.sm },
  fullError: { flex: 1, justifyContent: 'center' },
  headerLink: { fontSize: fontSize.md, fontWeight: '600' },
});
