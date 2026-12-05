import { useEffect } from 'react';
import { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { clamp01 } from '../utils/progress';
import { TIMING_PROGRESS } from './motion';

/**
 * Анимированная полоса прогресса.
 * `progress` — доля выполненных задач (вычисляется из данных, а не хранится отдельно).
 * Ширина и цвет полосы зависят от числового значения: ширина — прямо, цвет — через interpolateColor.
 */
export function useProgressAnimation(progress: number) {
  const { colors } = useTheme();
  const { high, medium, low } = colors.priority;

  const value = useSharedValue(0);

  useEffect(() => {
    // Значение ограничено диапазоном [0, 1]; плавное изменение — withTiming
    value.value = withTiming(clamp01(progress), TIMING_PROGRESS);
  }, [progress, value]);

  const barStyle = useAnimatedStyle(() => {
    const width = `${value.value * 100}%` as `${number}%`;
    return {
      width,
      backgroundColor: interpolateColor(value.value, [0, 0.5, 1], [high, medium, low]),
    };
  });

  return barStyle;
}
