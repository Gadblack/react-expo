import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { UNDO_TIMEOUT_MS, undoEntering, undoExiting } from '../../animations/motion';
import { useTheme } from '../../context/ThemeContext';
import { fontSize, radius, spacing } from '../../theme/spacing';

interface Props {
  title: string;
  onUndo: () => void;
}

/**
 * Плашка «Запись удалена · Отменить». Появляется и исчезает через entering/exiting.
 * Тонкая полоска внизу за UNDO_TIMEOUT_MS линейно сокращается и показывает, сколько осталось времени.
 * Сама плашка скрывается родителем по таймеру (useUndoDelete).
 */
export default function UndoBar({ title, onUndo }: Props) {
  const { colors } = useTheme();
  const remaining = useSharedValue(1);

  useEffect(() => {
    remaining.value = withTiming(0, { duration: UNDO_TIMEOUT_MS, easing: Easing.linear });
  }, [remaining]);

  const timerStyle = useAnimatedStyle(() => ({ width: `${remaining.value * 100}%` }));

  return (
    <Animated.View
      entering={undoEntering}
      exiting={undoExiting}
      style={[styles.bar, { backgroundColor: colors.card, borderColor: colors.border }]}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.row}>
        <Text style={[styles.message, { color: colors.text }]} numberOfLines={1}>
          Удалено: {title}
        </Text>
        <Pressable onPress={onUndo} hitSlop={10} accessibilityRole="button">
          <Text style={[styles.undo, { color: colors.primary }]}>Отменить</Text>
        </Pressable>
      </View>
      <Animated.View style={[styles.timer, { backgroundColor: colors.primary }, timerStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
  },
  message: { flex: 1, fontSize: fontSize.md },
  undo: { fontSize: fontSize.md, fontWeight: '700' },
  timer: { height: 3 },
});
