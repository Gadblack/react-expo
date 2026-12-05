import { useEffect } from 'react';
import {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  HIGHLIGHT_DELAY_MS,
  HIGHLIGHT_IN_MS,
  HIGHLIGHT_MAX_OPACITY,
  HIGHLIGHT_OUT_MS,
} from './motion';

/**
 * Дополнительное задание: последовательная анимация успешного создания записи.
 * Карточка появляется со смещением (entering из motion.ts), затем withSequence
 * кратко включает и плавно гасит цветную подсветку.
 */
export function useHighlightAnimation(enabled: boolean) {
  const highlight = useSharedValue(0);

  useEffect(() => {
    if (!enabled) return;
    highlight.value = withDelay(
      HIGHLIGHT_DELAY_MS,
      withSequence(
        withTiming(1, { duration: HIGHLIGHT_IN_MS }),
        withTiming(0, { duration: HIGHLIGHT_OUT_MS }),
      ),
    );
  }, [enabled, highlight]);

  const highlightStyle = useAnimatedStyle(() => ({
    opacity: interpolate(highlight.value, [0, 1], [0, HIGHLIGHT_MAX_OPACITY]),
  }));

  return highlightStyle;
}
