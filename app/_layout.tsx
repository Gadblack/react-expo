import { QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import { createQueryClient, SessionBridge } from '../src/api/queryClient';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { lightColors } from '../src/theme/colors';

/**
 * Связывает кэш запросов с сессией:
 * — 401 от API → signOut() (экран входа открывает Stack.Protected);
 * — при любом выходе (в т. ч. из настроек) кэш очищается, чтобы данные одного пользователя
 *   не попали к следующему.
 */
function SessionQueryBridge({ bridge }: { bridge: SessionBridge }) {
  const { signOut, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    bridge.onUnauthorized = () => {
      void signOut();
    };
    return () => {
      bridge.onUnauthorized = null;
    };
  }, [bridge, signOut]);

  const wasAuthenticated = useRef(false);
  useEffect(() => {
    if (wasAuthenticated.current && !isAuthenticated) queryClient.clear();
    wasAuthenticated.current = isAuthenticated;
  }, [isAuthenticated, queryClient]);

  return null;
}

function RootNavigator() {
  const { theme, colors, isLoaded: themeLoaded } = useTheme();
  const { isLoading: authLoading, isAuthenticated } = useAuth();

  // Пока читается тема и восстанавливается сессия — нейтральный экран загрузки.
  // Группу маршрутов до окончания проверки токена не выбираем: иначе экран входа
  // мигнул бы у пользователя, у которого сессия есть.
  if (!themeLoaded || authLoading) {
    return (
      <View
        style={[
          styles.loading,
          // Пока тема не прочитана, берём светлую по умолчанию; потом — выбранную пользователем,
          // чтобы в тёмной теме при восстановлении сессии не было белой вспышки.
          { backgroundColor: themeLoaded ? colors.background : lightColors.background },
        ]}
      >
        <ActivityIndicator
          size="large"
          color={themeLoaded ? colors.textMuted : lightColors.textMuted}
        />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        {/* Защищённые маршруты: доступны только при активной сессии.
            Прямой переход к ним без сессии перенаправляется на экран входа. */}
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>

        {/* Публичные маршруты: после входа недоступны, пользователь попадает в (app). */}
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        {/* Запасной маршрут: переадресует в доступную группу вместо «Unmatched Route». */}
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  // QueryClient создаётся один раз: useState с инициализатором не пересоздаёт его при рендерах
  const [bridge] = useState<SessionBridge>(() => ({ onUnauthorized: null }));
  const [queryClient] = useState(() => createQueryClient(bridge));

  return (
    // GestureHandlerRootView — обязательный корневой контейнер для GestureDetector (ЛР №5).
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider>
        <AuthProvider>
          <QueryClientProvider client={queryClient}>
            <SessionQueryBridge bridge={bridge} />
            <RootNavigator />
          </QueryClientProvider>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: lightColors.background,
  },
});
