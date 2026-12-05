import { useEffect } from 'react';
import {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { SPRING_STATUS } from './motion';

/**
 * Анимация смены статуса записи.
 *
 * Источник истины — `isCompleted`, который приходит из данных запроса задач через props.
 * SharedValue `done` хранит только «прогресс анимации» (0 — в работе, 1 — выполнено):
 * это не копия данных, а промежуточное значение, плавно догоняющее целевое.
 */
export function useStatusAnimation(isCompleted: boolean) {
  const { colors } = useTheme();
  const { card, doneCard, primary, textMuted } = colors;

  const done = useSharedValue(isCompleted ? 1 : 0);

  useEffect(() => {
    // Реакция на действие пользователя — пружина (withSpring)
    done.value = withSpring(isCompleted ? 1 : 0, SPRING_STATUS);
  }, [isCompleted, done]);

  /** Вся карточка: фон и прозрачность. */
  const cardStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(done.value, [0, 1], [card, doneCard]),
    opacity: interpolate(done.value, [0, 1], [1, 0.72], Extrapolation.CLAMP),
  }));

  /** Круг-чекбокс: заливка и рамка. */
  const checkboxStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(done.value, [0, 1], [card, primary]),
    borderColor: interpolateColor(done.value, [0, 1], [textMuted, primary]),
  }));

  /**
   * Галочка внутри чекбокса. Масштаб НЕ ограничиваем (по умолчанию Extrapolation.EXTEND):
   * пружина на мгновение «перелетает» за 1, и галочка слегка подпрыгивает.
   */
  const checkStyle = useAnimatedStyle(() => ({
    opacity: interpolate(done.value, [0, 0.4, 1], [0, 1, 1], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(done.value, [0, 1], [0.3, 1]) }],
  }));

  return { cardStyle, checkboxStyle, checkStyle };
}
