import * as SecureStore from 'expo-secure-store';

/**
 * Единый ключ токена. SecureStore допускает в ключе только буквы, цифры, «.», «-» и «_»,
 * поэтому ключ вида '@campus-planner/access-token' (как в AsyncStorage) здесь вызвал бы ошибку.
 */
const TOKEN_KEY = 'campus-planner.access-token';

/** Сохраняет access token в защищённом хранилище (Keychain / Android Keystore). */
export async function saveToken(token: string): Promise<void> {
  if (!(await SecureStore.isAvailableAsync())) {
    throw new Error('Безопасное хранилище недоступно на этой платформе.');
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

/** Читает токен; при любой ошибке хранилища считает, что токена нет. */
export async function readToken(): Promise<string | null> {
  try {
    if (!(await SecureStore.isAvailableAsync())) return null;
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

/** Удаляет токен. Ошибка удаления не должна мешать выходу из сессии. */
export async function removeToken(): Promise<void> {
  try {
    if (!(await SecureStore.isAvailableAsync())) return;
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // игнорируем: сессия в памяти всё равно будет очищена
  }
}
