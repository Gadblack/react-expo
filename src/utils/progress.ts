/**
 * Чистые функции для блока «Прогресс». Они не зависят от React и Reanimated,
 * поэтому легко проверяются отдельно и исполняются на JS-потоке.
 */

/** Ограничивает значение диапазоном [0, 1]. NaN и бесконечности превращаются в безопасные значения. */
export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/** Доля выполненных задач: completedCount / totalCount. Если задач нет — 0. Результат в [0, 1]. */
export function calcProgress(completedCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  return clamp01(completedCount / totalCount);
}

/** Целые проценты для подписи: 0.5 -> 50. */
export function toPercent(progress: number): number {
  return Math.round(clamp01(progress) * 100);
}
