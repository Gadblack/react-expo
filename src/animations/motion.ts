import {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOutDown,
  FadeOut,
  FadeOutRight,
  FadeOutUp,
  LinearTransition,
  WithSpringConfig,
  WithTimingConfig,
} from 'react-native-reanimated';

/**
 * «Токены движения»: все длительности, конфигурации и готовые entering/exiting-переходы
 * собраны в одном месте. Билдеры создаются один раз на уровне модуля (а не в теле компонента),
 * как рекомендует документация Reanimated, — так они не пересоздаются при каждом рендере.
 */

// ---------- Конфигурации для withSpring / withTiming ----------

/** Реакция на действие пользователя (отметка «выполнено»): лёгкий «пружинистый» отскок. */
export const SPRING_STATUS: WithSpringConfig = {
  damping: 12,
  stiffness: 180,
  mass: 0.8,
};

/** Полоса прогресса: плавное замедление к концу, без отскока. */
export const TIMING_PROGRESS: WithTimingConfig = {
  duration: 600,
  easing: Easing.out(Easing.cubic),
};

/** Поворот стрелки раскрытия. */
export const TIMING_CHEVRON: WithTimingConfig = {
  duration: 220,
  easing: Easing.out(Easing.quad),
};

// ---------- Подсветка новой записи (withSequence) ----------

/** Пауза перед появлением новой карточки: ждём, пока экран формы закроется. */
export const FRESH_CARD_DELAY_MS = 350;
/** Через сколько после старта появления начинается подсветка. */
export const HIGHLIGHT_DELAY_MS = FRESH_CARD_DELAY_MS + 380;
export const HIGHLIGHT_IN_MS = 250;
export const HIGHLIGHT_OUT_MS = 900;
/** Максимальная непрозрачность подсветки. */
export const HIGHLIGHT_MAX_OPACITY = 0.22;

// ---------- Готовые entering / exiting / layout-переходы ----------

/** Обычное появление карточки (фильтр, переключение статуса в фильтре и т.п.). */
export const cardEntering = FadeInDown.duration(280);
/** Появление только что созданной карточки: небольшое смещение снизу и задержка. */
export const freshCardEntering = FadeInDown.delay(FRESH_CARD_DELAY_MS).duration(380);
/** Исчезновение карточки при удалении. Запись из состояния удаляется сразу — анимация только визуальная. */
export const cardExiting = FadeOutRight.duration(220);

/** Раскрываемая область внутри карточки. */
export const detailsEntering = FadeIn.duration(200);
export const detailsExiting = FadeOut.duration(140);

/** Плашка «Найден черновик» на экране создания. */
export const bannerEntering = FadeInDown.duration(250);
export const bannerExiting = FadeOutUp.duration(180);

/** Плавное перемещение соседей и изменение высоты, когда состав списка/размер карточки меняется. */
export const listLayout = LinearTransition.duration(250);

// ---------- Жесты: свайп карточки (ЛР №5) ----------

/** Дистанция свайпа (px), начиная с которой действие считается подтверждённым. */
export const SWIPE_ACTION_THRESHOLD = 96;
/** Максимальное смещение карточки: дальше палец её не «утащит». */
export const SWIPE_MAX_DISTANCE = 136;
/** Горизонтальное смещение, после которого Pan активируется (меньше — это обычный тап). */
export const SWIPE_ACTIVATE_OFFSET = 10;
/** Вертикальное смещение, при котором Pan отменяется и управление получает прокрутка списка. */
export const SWIPE_FAIL_OFFSET_Y = 12;

/** Возврат карточки в положение 0: заметная, но быстро затухающая пружина. */
export const SPRING_SWIPE_RETURN: WithSpringConfig = {
  damping: 18,
  stiffness: 220,
  mass: 0.7,
};

// ---------- Отмена удаления (дополнительное задание ЛР №5) ----------

/** Сколько миллисекунд доступна кнопка «Отменить» после удаления. */
export const UNDO_TIMEOUT_MS = 5000;
export const undoEntering = FadeInDown.duration(220);
export const undoExiting = FadeOutDown.duration(260);
