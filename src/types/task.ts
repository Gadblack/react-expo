export type TaskStatus = 'active' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  dueDate?: string;
  /** Необязательное описание: показывается в раскрываемой области карточки. */
  description?: string;
}

export type CreateTaskInput = Omit<Task, 'id' | 'createdAt' | 'status'>;
export type UpdateTaskInput = Partial<CreateTaskInput> & {
  status?: TaskStatus;
};

/** Значения, которые отдаёт форма задачи (создание и редактирование). */
export type TaskFormValues = Pick<Task, 'title' | 'subject' | 'priority' | 'dueDate' | 'description'>;

/** Внутреннее состояние полей формы: дата хранится строкой, пустая строка = «не задана». */
export interface TaskFormFields {
  title: string;
  subject: string;
  priority: TaskPriority;
  dueDate: string;
  description: string;
}

export interface TaskFormErrors {
  title?: string;
  subject?: string;
  dueDate?: string;
}

export type TaskStatusFilter = TaskStatus | 'all';

/** Порядок списка: как на сервере, по приоритету или по ближайшему сроку сдачи (собственная функция ЛР №8). */
export type TaskSortMode = 'default' | 'priority' | 'deadline';

export interface TaskFilterOptions {
  query: string;
  status: TaskStatusFilter;
}

export interface TaskCounts {
  total: number;
  active: number;
  completed: number;
}

export const PRIORITIES: readonly TaskPriority[] = ['high', 'medium', 'low'];

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  active: 'В работе',
  completed: 'Выполнено',
};
