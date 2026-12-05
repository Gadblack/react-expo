import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from './client';

/** Изменяемый «мост»: корневой layout создаёт клиент раньше, чем доступен signOut. */
export interface SessionBridge {
  onUnauthorized: (() => void) | null;
}

function handleError(error: unknown, bridge: SessionBridge) {
  // Выход только при 401. Сеть, 400 и 500 показываются как обычная ошибка запроса.
  if (error instanceof ApiError && error.isUnauthorized) bridge.onUnauthorized?.();
}

/** Создаётся ОДИН раз (useState в корневом layout), иначе кэш пропадал бы при каждом рендере. */
export function createQueryClient(bridge: SessionBridge): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({ onError: (error) => handleError(error, bridge) }),
    mutationCache: new MutationCache({ onError: (error) => handleError(error, bridge) }),
    defaultOptions: {
      queries: {
        // Повтор только для сетевых сбоев и 5xx, и не более одного раза
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status !== null && error.status < 500) return false;
          return failureCount < 1;
        },
        staleTime: 30_000,
      },
      mutations: { retry: false },
    },
  });
}
