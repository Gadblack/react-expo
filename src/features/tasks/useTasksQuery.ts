import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { CreateTaskInput, Task, TaskStatusFilter, UpdateTaskInput } from '../../types/task';

type UserId = string | number;

/** Корневой ключ: все данные задач одного пользователя. */
export const tasksRootKey = (userId: UserId) => ['tasks', userId] as const;
/** Список; фильтр — часть ключа, у каждого фильтра своя запись кэша. */
export const tasksListKey = (userId: UserId, status: TaskStatusFilter) =>
  ['tasks', userId, { status }] as const;
/** Одна задача. */
export const taskDetailsKey = (userId: UserId, id: string) => ['tasks', userId, id] as const;

function requireToken(token: string | null): string {
  if (!token) throw new Error('Требуется вход в аккаунт.');
  return token;
}

/** Список задач текущего пользователя (серверная фильтрация по статусу). */
export function useTasksQuery(status: TaskStatusFilter = 'all') {
  const { user, accessToken } = useAuth();
  return useQuery({
    queryKey: tasksListKey(user?.id ?? '', status),
    queryFn: () => getTasks(requireToken(accessToken), status),
    enabled: Boolean(accessToken && user),
    // При смене фильтра остаётся прежний список, а не пустой экран загрузки
    placeholderData: keepPreviousData,
  });
}

/** Одна задача по id. */
export function useTaskQuery(id: string | undefined) {
  const { user, accessToken } = useAuth();
  return useQuery({
    queryKey: taskDetailsKey(user?.id ?? '', id ?? ''),
    queryFn: () => getTaskById(id as string, requireToken(accessToken)),
    enabled: Boolean(accessToken && user && id),
  });
}

export function useCreateTaskMutation() {
  const { user, accessToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(input, requireToken(accessToken)),
    onSuccess: () => {
      if (!user) return;
      return queryClient.invalidateQueries({ queryKey: tasksRootKey(user.id) });
    },
  });
}

export function useUpdateTaskMutation() {
  const { user, accessToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      updateTask(id, input, requireToken(accessToken)),
    onSuccess: async (_task, { id }) => {
      if (!user) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: tasksRootKey(user.id) }),
        queryClient.invalidateQueries({ queryKey: taskDetailsKey(user.id, id) }),
      ]);
    },
  });
}

export function useDeleteTaskMutation() {
  const { user, accessToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTask(id, requireToken(accessToken)),
    onSuccess: async (_result, id) => {
      if (!user) return;
      // Удалённую запись убираем из кэша деталей (повторный запрос дал бы 404),
      // затем обновляем все списки пользователя.
      queryClient.removeQueries({ queryKey: taskDetailsKey(user.id, id) });
      await queryClient.invalidateQueries({ queryKey: tasksRootKey(user.id) });
    },
  });
}

/** «Отменить» удаление: создаёт задачу заново (id на сервере будет новым). */
export function useRestoreTaskMutation() {
  const { user, accessToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (task: Task) => {
      const token = requireToken(accessToken);
      const created = await createTask(
        {
          title: task.title,
          subject: task.subject,
          priority: task.priority,
          dueDate: task.dueDate,
          description: task.description,
        },
        token,
      );
      return task.status === 'completed'
        ? updateTask(created.id, { status: 'completed' }, token)
        : created;
    },
    onSettled: () => {
      if (!user) return;
      return queryClient.invalidateQueries({ queryKey: tasksRootKey(user.id) });
    },
  });
}
