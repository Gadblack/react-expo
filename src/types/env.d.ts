// Типизация переменной окружения Expo (значение подставляется при сборке из .env).
declare namespace NodeJS {
  interface ProcessEnv {
    EXPO_PUBLIC_API_URL?: string;
  }
}
