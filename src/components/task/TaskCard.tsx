import React, { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import {
  cardEntering,
  cardExiting,
  detailsEntering,
  detailsExiting,
  freshCardEntering,
  listLayout,
} from '../../animations/motion';
import { useExpandAnimation } from '../../animations/useExpandAnimation';
import { useHighlightAnimation } from '../../animations/useHighlightAnimation';
import { useStatusAnimation } from '../../animations/useStatusAnimation';
import { useSwipeGesture } from '../../animations/useSwipeGesture';
import { useTheme } from '../../context/ThemeContext';
import { fontSize, radius, spacing } from '../../theme/spacing';
import { PRIORITY_LABELS, Task } from '../../types/task';
import { confirmTaskDeletion } from '../../utils/confirmDelete';
import { isRecentlyCreated, isTaskOverdue } from '../../utils/task';
import AppButton from '../ui/AppButton';

interface Props {
  task: Task;
  onPress: (id: string) => void;
  onToggle: (id: string) => void;
  /** Вызывается только ПОСЛЕ подтверждения удаления (свайп влево или кнопка «Удалить»). */
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
}

export default function TaskCard({ task, onPress, onToggle, onDelete, onEdit }: Props) {
  const { colors } = useTheme();
  const isCompleted = task.status === 'completed';
  const overdue = isTaskOverdue(task);
  const priorityColor = colors.priority[task.priority];

  // Раскрыта ли карточка — локальное UI-состояние, после перезапуска не сохраняется
  const [expanded, setExpanded] = useState(false);
  // Определяем один раз при монтировании: «свежая» карточка получает задержку и подсветку
  const [isFresh] = useState(() => isRecentlyCreated(task));

  const { cardStyle, checkboxStyle, checkStyle } = useStatusAnimation(isCompleted);
  const chevronStyle = useExpandAnimation(expanded);
  const highlightStyle = useHighlightAnimation(isFresh);

  // ----- Жесты (ЛР №5) -----
  // Защита от повторного Alert, если пользователь успел провести карточку ещё раз
  const confirmOpen = useRef(false);

  // Свайп вправо: смена основного статуса через уже существующую бизнес-логику
  const handleSwipeComplete = useCallback(() => onToggle(task.id), [onToggle, task.id]);

  // Свайп влево и кнопка «Удалить»: сначала подтверждение, и только потом removeTask.
  // Карточка тем временем уже вернулась на место (см. onFinalize в useSwipeGesture).
  const requestDelete = useCallback(async () => {
    if (confirmOpen.current) return;
    confirmOpen.current = true;
    try {
      const confirmed = await confirmTaskDeletion(task.title);
      if (confirmed) onDelete(task.id);
    } finally {
      confirmOpen.current = false;
    }
  }, [onDelete, task.id, task.title]);

  const swipe = useSwipeGesture({ onSwipeRight: handleSwipeComplete, onSwipeLeft: requestDelete });

  return (
    // Внешний контейнер: готовые entering/exiting-переходы и плавное изменение высоты.
    // Анимированные стили статуса вынесены на вложенный View, чтобы не конфликтовать с entering.
    <Animated.View
      entering={isFresh ? freshCardEntering : cardEntering}
      exiting={cardExiting}
      layout={listLayout}
      style={styles.outer}
    >
      {/* Фоновые области действий под движущейся карточкой */}
      <Animated.View
        style={[
          styles.swipeAction,
          styles.actionComplete,
          { backgroundColor: colors.priority.low },
          swipe.completeActionStyle,
        ]}
      >
        <Animated.Text
          style={[styles.actionLabel, { color: colors.primaryText }, swipe.completeLabelStyle]}
        >
          {isCompleted ? '↩ В работу' : '✓ Выполнить'}
        </Animated.Text>
      </Animated.View>
      <Animated.View
        style={[
          styles.swipeAction,
          styles.actionDelete,
          { backgroundColor: colors.danger },
          swipe.deleteActionStyle,
        ]}
      >
        <Animated.Text
          style={[styles.actionLabel, { color: colors.primaryText }, swipe.deleteLabelStyle]}
        >
          Удалить 🗑
        </Animated.Text>
      </Animated.View>

      <GestureDetector gesture={swipe.gesture}>
        {/* Фон равен фону экрана: полупрозрачная «выполненная» карточка не просвечивает цветом действия */}
        <Animated.View style={[styles.surface, { backgroundColor: colors.background }, swipe.slideStyle]}>
          <Animated.View style={[styles.card, { borderColor: colors.border }, cardStyle]}>
            {/* Подсветка новой записи (withSequence); не перехватывает нажатия */}
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                styles.highlight,
                { backgroundColor: colors.primary },
                highlightStyle,
              ]}
            />

            <View style={styles.row}>
              <Pressable
                onPress={() => onToggle(task.id)}
                hitSlop={8}
                accessibilityRole="checkbox"
                accessibilityLabel={`Выполнено: ${task.title}`}
                accessibilityState={{ checked: isCompleted }}
              >
                <Animated.View style={[styles.checkbox, checkboxStyle]}>
                  <Animated.Text style={[styles.check, { color: colors.primaryText }, checkStyle]}>
                    ✓
                  </Animated.Text>
                </Animated.View>
              </Pressable>

              <Pressable style={styles.body} onPress={() => onPress(task.id)}>
                <Text
                  style={[
                    styles.title,
                    { color: colors.text },
                    isCompleted && { color: colors.textMuted, textDecorationLine: 'line-through' },
                  ]}
                >
                  {task.title}
                </Text>
                <Text style={[styles.priority, { color: priorityColor }]}>
                  Приоритет: {PRIORITY_LABELS[task.priority].toLowerCase()}
                  {overdue ? <Text style={{ color: colors.danger }}> · Просрочено</Text> : null}
                </Text>
              </Pressable>

              <Pressable onPress={requestDelete} hitSlop={8} accessibilityRole="button">
                <Text style={[styles.delete, { color: colors.danger }]}>Удалить</Text>
              </Pressable>
            </View>

            <Pressable
              onPress={() => setExpanded((value) => !value)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              style={styles.toggle}
            >
              <Text style={[styles.toggleLabel, { color: colors.primary }]}>
                {expanded ? 'Свернуть' : 'Подробнее'}
              </Text>
              <Animated.Text style={[styles.chevron, { color: colors.primary }, chevronStyle]}>
                ▾
              </Animated.Text>
            </Pressable>

            {expanded && (
              <Animated.View
                entering={detailsEntering}
                exiting={detailsExiting}
                style={[styles.details, { borderTopColor: colors.border }]}
              >
                <DetailRow label="Предмет" value={task.subject} />
                {task.description ? <DetailRow label="Описание" value={task.description} /> : null}
                <DetailRow
                  label="Срок сдачи"
                  value={task.dueDate ?? 'не задан'}
                  color={overdue ? colors.danger : undefined}
                />
                <View style={styles.actions}>
                  <AppButton
                    label="Открыть"
                    variant="secondary"
                    onPress={() => onPress(task.id)}
                    style={styles.action}
                  />
                  <AppButton
                    label="Редактировать"
                    variant="secondary"
                    onPress={() => onEdit(task.id)}
                    style={styles.action}
                  />
                </View>
              </Animated.View>
            )}
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

function DetailRow({ label, value, color }: { label: string; value: string; color?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.detailValue, { color: color ?? colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // overflow: 'hidden' — при изменении высоты содержимое не вылезает за карточку и не перекрывает соседей
  outer: { marginBottom: 10, borderRadius: radius.md, overflow: 'hidden' },
  card: {
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.sm + 2,
  },
  // Движущаяся поверхность: то, что уезжает за пальцем
  surface: { borderRadius: radius.md },
  swipeAction: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  actionComplete: { alignItems: 'flex-start' },
  actionDelete: { alignItems: 'flex-end' },
  actionLabel: { fontSize: fontSize.md, fontWeight: '700' },
  highlight: { pointerEvents: 'none' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: { fontSize: 14, fontWeight: '700' },
  body: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600' },
  priority: { fontSize: fontSize.xs, fontWeight: '600', marginTop: spacing.xs },
  delete: { fontSize: fontSize.sm, fontWeight: '600' },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  toggleLabel: { fontSize: fontSize.sm, fontWeight: '600' },
  chevron: { fontSize: fontSize.md, fontWeight: '700' },
  details: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.sm + 2, gap: 10 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  detailLabel: { fontSize: fontSize.sm },
  detailValue: { fontSize: fontSize.sm + 1, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  action: { flex: 1, paddingVertical: 10 },
});
