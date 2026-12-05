/** Типы и функции для работы с API авторизации (ЛР №6). */
import { mockRequest } from './mockServer';

/** Данные для входа. */
export interface Credentials {
  login: string;
  password: string;
}

/** Текущий пользователь. Набор полей зависит от сервера, поэтому все, кроме id, необязательные. */
export interface AuthUser {
  id: string | number;
  login?: string;
  name?: string;
  email?: string;
}

/** Ответ POST /auth/login. */
export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
}

/**
 * Ошибка работы с API. `status` — HTTP-код ответа,
 * либо `null`, если ответа не было вовсе (нет сети, таймаут, не задан адрес).
 * `message` всегда подходит для показа пользователю.
 */
export class ApiError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }

  /** 401: неверные данные для входа или недействительный токен. */
  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

const REQUEST_TIMEOUT_MS = 15_000;

/** Общие тексты ошибок для интерфейса: технические сообщения и коды сервера пользователю не показываются. */
export const SERVER_ERROR_MESSAGE = 'Сервер временно недоступен. Попробуйте позже.';
export const BAD_RESPONSE_MESSAGE = 'Сервер вернул неожиданный ответ. Попробуйте позже.';

/** Понятное пользователю сообщение по HTTP-статусу (без кодов и текста ответа сервера). */
export function messageForStatus(status: number): string {
  if (status === 401) return 'Сессия истекла. Войдите снова.';
  if (status === 404) return 'Запись не найдена. Возможно, она была удалена.';
  if (status === 408 || status === 429) return 'Сервер сейчас занят. Повторите попытку чуть позже.';
  if (status >= 400 && status < 500) return 'Не удалось выполнить операцию. Проверьте введённые данные.';
  return SERVER_ERROR_MESSAGE;
}

/**
 * Базовый адрес API из .env (EXPO_PUBLIC_API_URL) без завершающего слэша.
 * Пустое значение и шаблон из .env.example («https://<адрес-учебного-api>») считаются «не задан».
 */
export function getApiUrl(): string {
  const url = process.env.EXPO_PUBLIC_API_URL?.trim() ?? '';
  if (url === '' || url.includes('<')) return '';
  return url.replace(/\/+$/, '');
}

/** true, если адрес API не задан и приложение работает с встроенным демо-сервером. */
export function isDemoApi(): boolean {
  return getApiUrl() === '';
}

/** Результат защищённого запроса: статус сообщается вызывающему коду, а не скрывается в исключении. */
export interface AuthorizedResponse {
  response: Response;
  status: number;
  ok: boolean;
  /** true только для 401. Именно этот признак означает «токен недействителен». */
  unauthorized: boolean;
}

/**
 * Выполняет fetch к API с таймаутом. Сетевые сбои и таймаут превращаются в ApiError(status = null).
 * HTTP-статусы здесь НЕ анализируются: это делает вызывающий код.
 */
async function request(path: string, init: RequestInit = {}): Promise<Response> {
  const baseUrl = getApiUrl();
  // Адрес не задан — демо-режим со встроенным имитатором сервера
  if (!baseUrl) return mockRequest(path, init);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(`${baseUrl}${path}`, { ...init, signal: controller.signal });
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError';
    throw new ApiError(
      aborted
        ? 'Сервер не отвечает. Попробуйте позже.'
        : 'Не удалось подключиться к серверу. Проверьте интернет-соединение.',
      null,
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Общий помощник для защищённых запросов (дополнительное задание ЛР №6).
 * Добавляет `Authorization: Bearer <token>` и возвращает статус ответа.
 * Сам ничего не разлогинивает: решение о выходе при 401 принимает вызывающий код.
 */
export async function authorizedFetch(
  path: string,
  token: string,
  init: RequestInit = {},
): Promise<AuthorizedResponse> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');

  const response = await request(path, { ...init, headers });
  return {
    response,
    status: response.status,
    ok: response.ok,
    unauthorized: response.status === 401,
  };
}

export async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Приводит ответ сервера к AuthUser; бросает ApiError, если в ответе нет пользователя. */
function parseUser(raw: unknown): AuthUser {
  // Допускаем и «голый» объект пользователя, и обёртку { user: {...} }
  const source = isRecord(raw) && isRecord(raw.user) ? raw.user : raw;
  if (!isRecord(source)) {
    throw new ApiError(BAD_RESPONSE_MESSAGE, null);
  }
  const { id, login, name, email } = source;
  return {
    id: typeof id === 'string' || typeof id === 'number' ? id : '',
    login: typeof login === 'string' ? login : undefined,
    name: typeof name === 'string' ? name : undefined,
    email: typeof email === 'string' ? email : undefined,
  };
}

/** POST /auth/login. 401 превращается в понятное «Неверный логин или пароль». */
export async function signIn(credentials: Credentials): Promise<LoginResponse> {
  const response = await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ login: credentials.login, password: credentials.password }),
  });

  if (!response.ok) {
    if (response.status === 401) throw new ApiError('Неверный логин или пароль.', 401);
    throw new ApiError(messageForStatus(response.status), response.status);
  }

  const data = await readJson(response);
  if (!isRecord(data) || typeof data.accessToken !== 'string' || data.accessToken === '') {
    throw new ApiError(BAD_RESPONSE_MESSAGE, null);
  }

  return {
    accessToken: data.accessToken,
    expiresIn: typeof data.expiresIn === 'number' ? data.expiresIn : 0,
    user: parseUser(data.user),
  };
}

/** GET /auth/me. 401 означает, что токен недействителен. */
export async function getCurrentUser(token: string): Promise<AuthUser> {
  const { response, ok, unauthorized, status } = await authorizedFetch('/auth/me', token);

  if (unauthorized) throw new ApiError(messageForStatus(401), 401);
  if (!ok) throw new ApiError(messageForStatus(status), status);

  return parseUser(await readJson(response));
}
