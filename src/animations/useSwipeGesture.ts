import { useMemo } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { runOnJS } from 'react-native-worklets';
import {
  SPRING_SWIPE_RETURN,
  SWIPE_ACTION_THRESHOLD,
  SWIPE_ACTIVATE_OFFSET,
  SWIPE_FAIL_OFFSET_Y,
  SWIPE_MAX_DISTANCE,
} from './motion';

interface Options {
  /** Вызывается в JS-потоке, когда карточку провели вправо дальше порога. */
  onSwipeRight: () => void;
  /** Вызывается в JS-потоке, когда карточку провели влево дальше порога. */
  onSwipeLeft: () => void;
}

/**
 * Горизонтальный свайп карточки (ЛР №5).
 *
 * `translateX` — SharedValue с текущим смещением; он живёт в UI-потоке и обновляется
 * прямо из жеста, без ререндеров React. Бизнес-логика (смена статуса, удаление)
 * вызывается только после завершения жеста и только через `runOnJS`.
 *
 * Конфликты с другими жестами:
 *  - `activeOffsetX` — Pan включается только после небольшого горизонтального сдвига,
 *    поэтому обычный тап по карточке остаётся тапом;
 *  - `failOffsetY` — при вертикальном движении Pan отменяется и список прокручивается.
 */
export function useSwipeGesture({ onSwipeRight, onSwipeLeft }: Options) {
  const translateX = useSharedValue(0);
  // Смещение на момент начала жеста: нужно, если новый жест начался, пока карточка ещё возвращается.
  const startX = useSharedValue(0);

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-SWIPE_ACTIVATE_OFFSET, SWIPE_ACTIVATE_OFFSET])
        .failOffsetY([-SWIPE_FAIL_OFFSET_Y, SWIPE_FAIL_OFFSET_Y])
        .onStart(() => {
          startX.value = translateX.value;
        })
        .onUpdate((event) => {
          // Ограничение: карточка не может уехать дальше SWIPE_MAX_DISTANCE в любую сторону
          const next = startX.value + event.translationX;
          translateX.value = Math.max(-SWIPE_MAX_DISTANCE, Math.min(SWIPE_MAX_DISTANCE, next));
        })
        .onEnd(() => {
          // onEnd вызывается только при успешном завершении жеста (не при отмене)
          if (translateX.value >= SWIPE_ACTION_THRESHOLD) {
            runOnJS(onSwipeRight)();
          } else if (translateX.value <= -SWIPE_ACTION_THRESHOLD) {
            runOnJS(onSwipeLeft)();
          }
        })
        .onFinalize(() => {
          // Вызывается всегда (и после успеха, и после отмены): плавный возврат в позицию 0.
          // Порог не достигнут — это и есть «возврат»; достигнут — карточка встаёт на место,
          // пока JS обрабатывает действие (смена статуса или Alert).
          translateX.value = withSpring(0, SPRING_SWIPE_RETURN);
        }),
    [onSwipeRight, onSwipeLeft, translateX, startX],
  );

  /** Движущаяся поверхность карточки. */
  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  /** Фон «Выполнить»: виден при свайпе вправо, интенсивность растёт с дистанцией. */
  const completeActionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_ACTION_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));

  /** Фон «Удалить»: виден при свайпе влево. */
  const deleteActionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_ACTION_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));

  /** Подпись слегка «вырастает», когда порог достигнут: жест будет засчитан. */
  const completeLabelStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          translateX.value,
          [SWIPE_ACTION_THRESHOLD * 0.5, SWIPE_ACTION_THRESHOLD],
          [0.9, 1.08],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  const deleteLabelStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          translateX.value,
          [-SWIPE_ACTION_THRESHOLD, -SWIPE_ACTION_THRESHOLD * 0.5],
          [1.08, 0.9],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return {
    gesture,
    slideStyle,
    completeActionStyle,
    deleteActionStyle,
    completeLabelStyle,
    deleteLabelStyle,
  };
}
