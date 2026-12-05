/** Общий помощник для защищённых запросов к учебному API (ЛР №7). */
import { ApiError, authorizedFetch, messageForStatus, readJson } from './auth';

export { ApiError };

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** Тело запроса; сериализуется в JSON. */
  body?: unknown;
}

/**
 * Выполняет запрос с заголовком `Authorization: Bearer <token>`, проверяет `response.ok`
 * и возвращает разобранный JSON (null для пустого ответа, например 204).
 * При ошибке бросает ApiError со статусом. Сам сессию НЕ завершает:
 * реакцию на 401 выполняет QueryClient (см. queryClient.ts).
 */
export async function apiRequest(
  path: string,
  token: string,
  options: ApiRequestOptions = {},
): Promise<unknown> {
  const headers: Record<string, string> = {};
  const init: RequestInit = { method: options.method ?? 'GET', headers };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(options.body);
  }

  const { response, ok, status } = await authorizedFetch(path, token, init);

  if (!ok) {
    // Текст ответа сервера пользователю не показываем: сообщение зависит только от статуса.
    throw new ApiError(messageForStatus(status), status);
  }

  if (status === 204) return null;
  return readJson(response);
}
