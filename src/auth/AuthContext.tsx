import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ApiError,
  AuthorizedResponse,
  AuthUser,
  authorizedFetch as apiAuthorizedFetch,
  Credentials,
  getCurrentUser,
  signIn as apiSignIn,
} from '../api/auth';
import { readToken, removeToken, saveToken } from './authStorage';

interface AuthContextValue {
  user: AuthUser | null;
  /** Токен хранится в памяти приложения; на диске он только в SecureStore. */
  accessToken: string | null;
  /** true, пока при запуске восстанавливается сессия. */
  isLoading: boolean;
  isAuthenticated: boolean;
  /** Сообщение для экрана входа, если сессию не удалось восстановить из-за сети или сервера. */
  sessionNotice: string | null;
  signIn: (credentials: Credentials) => Promise<void>;
  signOut: () => Promise<void>;
  /**
   * Защищённый запрос с токеном текущей сессии. Возвращает статус ответа;
   * при 401 завершает сессию, при сетевой ошибке или ответе 5xx сессию не трогает.
   */
  authorizedFetch: (path: string, init?: RequestInit) => Promise<AuthorizedResponse>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  // Актуальный токен для сравнения после await: ответ 401 на запрос со старым токеном
  // не должен завершать уже новую сессию.
  const tokenRef = useRef<string | null>(null);
  useEffect(() => {
    tokenRef.current = accessToken;
  }, [accessToken]);

  // Восстановление сессии при запуске: токен из SecureStore → GET /auth/me
  useEffect(() => {
    let active = true;

    (async () => {
      const token = await readToken();
      if (!token) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser(token);
        if (!active) return;
        setUser(currentUser);
        setAccessToken(token);
      } catch (error) {
        if (error instanceof ApiError && error.isUnauthorized) {
          // Токен недействителен: удаляем и завершаем сессию
          await removeToken();
        } else if (active) {
          // Нет сети или сбой сервера — это не значит, что токен плохой.
          // Токен остаётся в хранилище, при следующем запуске попробуем снова.
          setSessionNotice(
            error instanceof ApiError
              ? `Не удалось восстановить сессию. ${error.message}`
              : 'Не удалось восстановить сессию.',
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (credentials: Credentials) => {
    const result = await apiSignIn(credentials);
    await saveToken(result.accessToken);
    setSessionNotice(null);
    setUser(result.user);
    setAccessToken(result.accessToken);
  }, []);

  const signOut = useCallback(async () => {
    await removeToken();
    setUser(null);
    setAccessToken(null);
  }, []);

  const authorizedFetch = useCallback(
    async (path: string, init?: RequestInit): Promise<AuthorizedResponse> => {
      if (!accessToken) throw new ApiError('Требуется вход в аккаунт.', 401);
      const result = await apiAuthorizedFetch(path, accessToken, init);
      // Выход только при 401, а не при любой ошибке сети или сервера
      if (result.unauthorized && tokenRef.current === accessToken) await signOut();
      return result;
    },
    [accessToken, signOut],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      isLoading,
      isAuthenticated: user !== null && accessToken !== null,
      sessionNotice,
      signIn,
      signOut,
      authorizedFetch,
    }),
    [user, accessToken, isLoading, sessionNotice, signIn, signOut, authorizedFetch],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth должен использоваться внутри AuthProvider');
  return ctx;
}
