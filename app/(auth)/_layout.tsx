import { Stack } from 'expo-router';
import React from 'react';
import { useTheme } from '../../src/context/ThemeContext';

/** Навигатор публичного раздела: пока только экран входа. */
export default function AuthLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="login" />
    </Stack>
  );
}
