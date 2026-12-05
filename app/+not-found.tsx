import { Redirect } from 'expo-router';
import React from 'react';
import { useAuth } from '../src/auth/AuthContext';

/**
 * Запасной маршрут. Stack.Protected закрывает группу маршрутов от неподходящей сессии, а адрес "/"
 * (экран задач) без сессии, как и "/login" при активной сессии, роутер считает ненайденным.
 * Вместо «Unmatched Route» отправляем пользователя в доступную ему группу.
 * Корневой layout показывает навигатор только после восстановления сессии, поэтому isAuthenticated здесь уже актуален.
 */
export default function NotFound() {
  const { isAuthenticated } = useAuth();
  return <Redirect href={isAuthenticated ? '/' : '/login'} />;
}
