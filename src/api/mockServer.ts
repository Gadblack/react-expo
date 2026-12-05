/**
 * Демо-режим: встроенный имитатор учебного API по контракту ЛР №6–7 (авторизация и задачи).
 * Включается автоматически, пока EXPO_PUBLIC_API_URL не задан (см. getApiUrl в auth.ts),
 * чтобы приложение можно было запустить и проверить без доступа к серверу преподавателя.
 * Когда адрес реального API указан в .env, этот файл не используется.
 */

import { INITIAL_TASKS } from '../data/initialTasks';
import { Task } from '../types/task';

export const DEMO_LOGIN = 'student';
export const DEMO_PASSWORD = 'student123';

const DEMO_TOKEN_PREFIX = 'demo-token-';
const DEMO_USER = { id: 1, login: DEMO_LOGIN, name: 'Студент', email: 'student@campus.local' };
const LATENCY_MS = 400;

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

// Задачи демо-пользователя хранятся в памяти (сбрасываются при перезапуске приложения)
const demoTasks: Map<string, Task[]> = new Map();
let nextTaskId = 100;

function tasksOf(userId: string): Task[] {
  let list = demoTasks.get(userId);
  if (!list) {
    list = INITIAL_TASKS.map((task) => ({ ...task }));
    demoTasks.set(userId, list);
  }
  return list;
}

function isStatus(value: unknown): value is Task['status'] {
  return value === 'active' || value === 'completed';
}

function isPriority(value: unknown): value is Task['priority'] {
  return value === 'low' || value === 'medium' || value === 'high';
}

function handleTasks(method: string, path: string, init: RequestInit): Response | null {
  const [pathname, queryString = ''] = path.split('?');
  const match = /^\/tasks(?:\/([^/]+))?$/.exec(pathname);
  if (!match) return null;

  const auth = new Headers(init.headers).get('Authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token.startsWith(DEMO_TOKEN_PREFIX)) return json(401, { message: 'Токен недействителен' });

  const list = tasksOf(String(DEMO_USER.id));
  const id = match[1] ? decodeURIComponent(match[1]) : undefined;

  let body: Record<string, unknown> = {};
  if (init.body !== undefined) {
    try {
      const parsed: unknown = JSON.parse(String(init.body));
      if (typeof parsed === 'object' && parsed !== null) body = parsed as Record<string, unknown>;
    } catch {
      return json(400, { message: 'Некорректный запрос' });
    }
  }

  if (!id) {
    if (method === 'GET') {
      const status = new URLSearchParams(queryString).get('status');
      return json(200, status ? list.filter((task) => task.status === status) : list);
    }
    if (method === 'POST') {
      if (typeof body.title !== 'string' || body.title.trim() === '') {
        return json(400, { message: 'Укажите название задачи' });
      }
      if (typeof body.subject !== 'string' || body.subject.trim() === '') {
        return json(400, { message: 'Укажите предмет' });
      }
      const task: Task = {
        id: String(nextTaskId++),
        title: body.title,
        subject: body.subject,
        priority: isPriority(body.priority) ? body.priority : 'medium',
        status: 'active',
        createdAt: new Date().toISOString(),
        dueDate: typeof body.dueDate === 'string' ? body.dueDate : undefined,
        description: typeof body.description === 'string' ? body.description : undefined,
      };
      list.unshift(task);
      return json(201, task);
    }
    return json(404, { message: 'Не найдено' });
  }

  const index = list.findIndex((task) => task.id === id);
  if (index === -1) return json(404, { message: 'Задача не найдена' });

  if (method === 'GET') return json(200, list[index]);
  if (method === 'PATCH') {
    const current = list[index];
    const next: Task = { ...current };
    if (typeof body.title === 'string' && body.title.trim() !== '') next.title = body.title;
    if (typeof body.subject === 'string' && body.subject.trim() !== '') next.subject = body.subject;
    if (isPriority(body.priority)) next.priority = body.priority;
    if (isStatus(body.status)) next.status = body.status;
    if ('dueDate' in body) next.dueDate = typeof body.dueDate === 'string' ? body.dueDate : undefined;
    if ('description' in body) {
      next.description = typeof body.description === 'string' ? body.description : undefined;
    }
    list[index] = next;
    return json(200, next);
  }
  if (method === 'DELETE') {
    list.splice(index, 1);
    return new Response(null, { status: 204 });
  }
  return json(404, { message: 'Не найдено' });
}

export async function mockRequest(path: string, init: RequestInit = {}): Promise<Response> {
  await delay(LATENCY_MS);
  const method = (init.method ?? 'GET').toUpperCase();

  if (method === 'POST' && path === '/auth/login') {
    let body: { login?: unknown; password?: unknown } = {};
    try {
      body = JSON.parse(String(init.body ?? '{}'));
    } catch {
      return json(400, { message: 'Некорректный запрос' });
    }
    if (body.login === DEMO_LOGIN && body.password === DEMO_PASSWORD) {
      return json(200, {
        accessToken: `${DEMO_TOKEN_PREFIX}${Date.now().toString(36)}`,
        expiresIn: 3600,
        user: DEMO_USER,
      });
    }
    return json(401, { message: 'Неверный логин или пароль' });
  }

  if (method === 'GET' && path === '/auth/me') {
    const auth = new Headers(init.headers).get('Authorization') ?? '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (token.startsWith(DEMO_TOKEN_PREFIX)) return json(200, DEMO_USER);
    return json(401, { message: 'Токен недействителен' });
  }

  const tasksResponse = handleTasks(method, path, init);
  if (tasksResponse) return tasksResponse;

  return json(404, { message: 'Не найдено' });
}
