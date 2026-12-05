import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useProgressAnimation } from '../../animations/useProgressAnimation';
import { useTheme } from '../../context/ThemeContext';
import { fontSize, radius, spacing } from '../../theme/spacing';
import { calcProgress, toPercent } from '../../utils/progress';

interface Props {
  completed: number;
  total: number;
}

/** Блок «Прогресс»: доля выполненных задач в виде анимированной полосы. */
export default function ProgressBar({ completed, total }: Props) {
  const { colors } = useTheme();

  // Доля вычисляется из данных (completed / total, при total = 0 — ноль, диапазон [0, 1])
  const progress = calcProgress(completed, total);
  const percent = toPercent(progress);
  const barStyle = useProgressAnimation(progress);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Прогресс</Text>
        <Text style={[styles.percent, { color: colors.textSecondary }]}>{percent}%</Text>
      </View>

      <View
        style={[styles.track, { backgroundColor: colors.border }]}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: percent }}
      >
        <Animated.View style={[styles.bar, barStyle]} />
      </View>

      <Text style={[styles.caption, { color: colors.textSecondary }]}>
        Выполнено {completed} из {total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1, gap: spacing.sm },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  title: { fontSize: fontSize.lg, fontWeight: '700' },
  percent: { fontSize: fontSize.md, fontWeight: '600' },
  track: { height: 10, borderRadius: radius.pill, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: radius.pill },
  caption: { fontSize: fontSize.sm },
});
