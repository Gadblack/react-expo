import { useEffect } from 'react';
import { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { TIMING_CHEVRON } from './motion';

/**
 * Поворот стрелки у кнопки «Подробнее». Раскрытие самой области выполняют
 * entering/exiting + layout-переход (см. TaskCard); здесь — только значение 0..1 для стрелки.
 * Состояние `expanded` остаётся обычным React-состоянием карточки.
 */
export function useExpandAnimation(expanded: boolean) {
  const progress = useSharedValue(expanded ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(expanded ? 1 : 0, TIMING_CHEVRON);
  }, [expanded, progress]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(progress.value, [0, 1], [0, 180])}deg` }],
  }));

  return chevronStyle;
}
