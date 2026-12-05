/** Слой задач: единственное место, где собираются URL и разбираются ответы сервера. */
import { CreateTaskInput, Task, TaskStatusFilter, UpdateTaskInput } from '../types/task';
import { normalizeTask } from '../utils/task';
import { BAD_RESPONSE_MESSAGE, isRecord } from './auth';
import { apiRequest, ApiError } from './client';

/** Принимает и «голый» массив, и обёртку { tasks | items | data: [...] }. */
function parseTaskList(raw: unknown): Task[] {
  const source = Array.isArray(raw)
    ? raw
    : isRecord(raw)
      ? (raw.tasks ?? raw.items ?? raw.data)
      : null;
  if (!Array.isArray(source)) throw new ApiError(BAD_RESPONSE_MESSAGE, null);
  const tasks: Task[] = [];
  for (const item of source) {
    const task = normalizeTask(item);
    if (task) tasks.push(task);
  }
  return tasks;
}

/** Принимает и объект задачи, и обёртку { task | data: {...} }. */
function parseTask(raw: unknown): Task {
  const source = isRecord(raw) ? (raw.task ?? raw.data ?? raw) : raw;
  const task = normalizeTask(source);
  if (!task) throw new ApiError(BAD_RESPONSE_MESSAGE, null);
  return task;
}

const taskPath = (id: string) => `/tasks/${encodeURIComponent(id)}`;

/** GET /tasks (с фильтром по статусу — GET /tasks?status=active). */
export async function getTasks(token: string, status: TaskStatusFilter = 'all'): Promise<Task[]> {
  const query = status === 'all' ? '' : `?status=${encodeURIComponent(status)}`;
  return parseTaskList(await apiRequest(`/tasks${query}`, token));
}

/** GET /tasks/:id */
export async function getTaskById(id: string, token: string): Promise<Task> {
  return parseTask(await apiRequest(taskPath(id), token));
}

/** POST /tasks */
export async function createTask(input: CreateTaskInput, token: string): Promise<Task> {
  return parseTask(await apiRequest('/tasks', token, { method: 'POST', body: input }));
}

/** PATCH /tasks/:id */
export async function updateTask(
  id: string,
  input: UpdateTaskInput,
  token: string,
): Promise<Task> {
  return parseTask(await apiRequest(taskPath(id), token, { method: 'PATCH', body: input }));
}

/** DELETE /tasks/:id */
export async function deleteTask(id: string, token: string): Promise<void> {
  await apiRequest(taskPath(id), token, { method: 'DELETE' });
}
