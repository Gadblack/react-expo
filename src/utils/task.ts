import {
  CreateTaskInput,
  Task,
  TaskCounts,
  TaskFilterOptions,
  TaskFormErrors,
  TaskFormFields,
  TaskFormValues,
  TaskPriority,
  TaskSortMode,
  TaskStatus,
  TaskStatusFilter,
} from '../types/task';

// ---------- Подсчёт, сортировка, фильтрация ----------

export function countTasks(tasks: readonly Task[]): TaskCounts {
  const completed = tasks.filter((task) => task.status === 'completed').length;
  return { total: tasks.length, completed, active: tasks.length - completed };
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

/** Возвращает новый массив: сначала высокий приоритет. Порядок внутри группы сохраняется. */
export function sortTasksByPriority(tasks: readonly Task[]): Task[] {
  return [...tasks].sort((a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]);
}

/**
 * Сортировка по сроку сдачи (собственная функция ЛР №8). Новый массив:
 * 1) невыполненные с датой — от ближайшего срока (просроченные первыми);
 * 2) невыполненные без даты;
 * 3) выполненные. Порядок равных элементов сохраняется.
 */
export function sortTasksByDeadline(tasks: readonly Task[]): Task[] {
  const rank = (task: Task): number => {
    if (task.status === 'completed') return 2;
    return task.dueDate && parseDueDate(task.dueDate) ? 0 : 1;
  };
  const time = (task: Task): number => parseDueDate(task.dueDate ?? '')?.getTime() ?? 0;
  return tasks
    .map((task, index) => ({ task, index }))
    .sort((a, b) => {
      const byRank = rank(a.task) - rank(b.task);
      if (byRank !== 0) return byRank;
      if (rank(a.task) === 0) {
        const byTime = time(a.task) - time(b.task);
        if (byTime !== 0) return byTime;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.task);
}

/** Применяет выбранный режим сортировки. */
export function sortTasks(tasks: readonly Task[], mode: TaskSortMode): Task[] {
  if (mode === 'priority') return sortTasksByPriority(tasks);
  if (mode === 'deadline') return sortTasksByDeadline(tasks);
  return [...tasks];
}

export function filterTasksByStatus(tasks: readonly Task[], status: TaskStatusFilter): Task[] {
  if (status === 'all') return [...tasks];
  return tasks.filter((task) => task.status === status);
}

/** Поиск по названию или предмету (без учёта регистра) + фильтр по статусу. */
export function filterTasks(tasks: readonly Task[], options: TaskFilterOptions): Task[] {
  const query = options.query.trim().toLowerCase();
  return filterTasksByStatus(tasks, options.status).filter(
    (task) =>
      query === '' ||
      task.title.toLowerCase().includes(query) ||
      task.subject.toLowerCase().includes(query),
  );
}

// ---------- Даты ----------

/** Разбирает строку ГГГГ-ММ-ДД. Возвращает null для неверного формата или несуществующей даты. */
export function parseDueDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

/** Задача просрочена, если она не выполнена и срок (включительно весь день) уже прошёл. */
export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (task.status !== 'active' || !task.dueDate) return false;
  const due = parseDueDate(task.dueDate);
  if (!due) return false;
  const endOfDay = new Date(due.getFullYear(), due.getMonth(), due.getDate() + 1);
  return now.getTime() >= endOfDay.getTime();
}

// ---------- Создание и валидация ----------

export function createTaskFromInput(input: CreateTaskInput, now: Date = new Date()): Task {
  return {
    ...input,
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    status: 'active',
    createdAt: now.toISOString(),
  };
}

export function toggleStatus(status: TaskStatus): TaskStatus {
  return status === 'active' ? 'completed' : 'active';
}

export function validateTaskForm(fields: TaskFormFields): TaskFormErrors {
  const errors: TaskFormErrors = {};
  if (fields.title.trim() === '') errors.title = 'Введите название задачи';
  if (fields.subject.trim() === '') errors.subject = 'Введите предмет';
  const dueDate = fields.dueDate.trim();
  if (dueDate !== '' && parseDueDate(dueDate) === null) {
    errors.dueDate = 'Формат даты: ГГГГ-ММ-ДД, например 2026-12-31';
  }
  return errors;
}

export function hasErrors(errors: TaskFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}

export function fieldsToValues(fields: TaskFormFields): TaskFormValues {
  const dueDate = fields.dueDate.trim();
  const description = fields.description.trim();
  return {
    title: fields.title.trim(),
    subject: fields.subject.trim(),
    priority: fields.priority,
    dueDate: dueDate === '' ? undefined : dueDate,
    description: description === '' ? undefined : description,
  };
}

// ---------- Новая запись (для анимации подсветки) ----------

/** Окно, в течение которого запись считается «только что созданной». */
export const FRESH_TASK_WINDOW_MS = 2500;

/**
 * Запись создана совсем недавно. Используется карточкой в момент монтирования,
 * чтобы один раз проиграть подсветку. Данные при этом не меняются.
 */
export function isRecentlyCreated(
  task: Task,
  now: Date = new Date(),
  windowMs: number = FRESH_TASK_WINDOW_MS,
): boolean {
  const created = Date.parse(task.createdAt);
  if (Number.isNaN(created)) return false;
  const age = now.getTime() - created;
  return age >= 0 && age <= windowMs;
}

// ---------- Безопасный разбор данных из хранилища (без any) ----------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPriority(value: unknown): value is TaskPriority {
  return value === 'low' || value === 'medium' || value === 'high';
}

function isStatus(value: unknown): value is TaskStatus {
  return value === 'active' || value === 'completed';
}

/** Приводит запись из хранилища к Task. Понимает и старый формат (isCompleted). */
export function normalizeTask(raw: unknown): Task | null {
  if (!isRecord(raw)) return null;
  const { id, title, subject, priority, status, isCompleted, createdAt, dueDate, description } =
    raw;
  // Сервер может отдавать числовой id: внутри приложения идентификатор всегда строка
  const stringId = typeof id === 'number' ? String(id) : id;
  if (typeof stringId !== 'string' || typeof title !== 'string' || typeof subject !== 'string') {
    return null;
  }
  const resolvedStatus: TaskStatus = isStatus(status)
    ? status
    : isCompleted === true
      ? 'completed'
      : 'active';
  return {
    id: stringId,
    title,
    subject,
    priority: isPriority(priority) ? priority : 'medium',
    status: resolvedStatus,
    createdAt: typeof createdAt === 'string' ? createdAt : new Date().toISOString(),
    dueDate: typeof dueDate === 'string' && dueDate !== '' ? dueDate : undefined,
    description: typeof description === 'string' && description !== '' ? description : undefined,
  };
}

export function parseStoredTasks(raw: unknown): Task[] | null {
  if (!Array.isArray(raw)) return null;
  const tasks: Task[] = [];
  for (const item of raw) {
    const task = normalizeTask(item);
    if (task) tasks.push(task);
  }
  return tasks;
}

export function parseTaskFormValues(raw: unknown): TaskFormValues | null {
  if (!isRecord(raw)) return null;
  const { title, subject, priority, dueDate, description } = raw;
  if (typeof title !== 'string' || typeof subject !== 'string') return null;
  return {
    title,
    subject,
    priority: isPriority(priority) ? priority : 'medium',
    dueDate: typeof dueDate === 'string' && dueDate !== '' ? dueDate : undefined,
    description: typeof description === 'string' && description !== '' ? description : undefined,
  };
}
