import { Stack } from 'expo-router';
import React from 'react';
import { useTheme } from '../../src/context/ThemeContext';

/** Навигатор защищённого раздела: экраны планировщика из ЛР №1–5. */
export default function AppLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Campus Planner' }} />
      <Stack.Screen name="task/new" options={{ title: 'Новая задача' }} />
      <Stack.Screen name="task/[id]" options={{ title: 'Детали задачи' }} />
      <Stack.Screen name="task/edit/[id]" options={{ title: 'Редактирование' }} />
      <Stack.Screen name="settings" options={{ title: 'Настройки' }} />
    </Stack>
  );
}
