import { TaskPriority } from '../types/task';

export type ThemeName = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  card: string;
  /** Фон карточки выполненной задачи (к нему плавно переходит анимация статуса). */
  doneCard: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryText: string;
  danger: string;
  inputBackground: string;
  priority: Record<TaskPriority, string>;
}

export const lightColors: ThemeColors = {
  background: '#EEF2F7',
  card: '#FFFFFF',
  doneCard: '#E9F5EE',
  text: '#1B2430',
  textSecondary: '#4A5565',
  textMuted: '#7A8594',
  border: '#D5DCE6',
  primary: '#2F6FED',
  primaryText: '#FFFFFF',
  danger: '#D64545',
  inputBackground: '#FFFFFF',
  priority: { high: '#D64545', medium: '#C77D00', low: '#2E9E5B' },
};

export const darkColors: ThemeColors = {
  background: '#0F1722',
  card: '#1B2432',
  doneCard: '#18302B',
  text: '#E8EDF4',
  textSecondary: '#A9B4C3',
  textMuted: '#7F8A9A',
  border: '#2D3849',
  primary: '#6C9BFF',
  primaryText: '#0F1722',
  danger: '#FF7A7A',
  inputBackground: '#141C29',
  priority: { high: '#FF7A7A', medium: '#FFB84D', low: '#5CD08A' },
};

export const themes: Record<ThemeName, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};
