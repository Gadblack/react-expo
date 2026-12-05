import { Task } from '../types/task';

export const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Решить задачи по интегралам',
    subject: 'Математика',
    priority: 'high',
    status: 'active',
    createdAt: '2026-09-01T09:00:00.000Z',
    dueDate: '2026-10-10',
    description: 'Разобрать пример из лекции и решить номера 12–18 из задачника.',
  },
  {
    id: '2',
    title: 'Подготовить доклад',
    subject: 'История',
    priority: 'medium',
    status: 'completed',
    createdAt: '2026-09-02T09:00:00.000Z',
  },
  {
    id: '3',
    title: 'Сдать лабораторную №1',
    subject: 'Мобильная разработка',
    priority: 'high',
    status: 'active',
    createdAt: '2026-09-03T09:00:00.000Z',
    dueDate: '2026-12-25',
    description: 'Подготовить отчёт и показать работающее приложение преподавателю.',
  },
  {
    id: '4',
    title: 'Выучить 30 слов',
    subject: 'Английский язык',
    priority: 'low',
    status: 'active',
    createdAt: '2026-09-04T09:00:00.000Z',
  },
];
