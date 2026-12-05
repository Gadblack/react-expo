import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useTaskForm } from '../../hooks/useTaskForm';
import { radius, spacing } from '../../theme/spacing';
import { TaskFormValues } from '../../types/task';
import AppButton from '../ui/AppButton';
import AppInput from '../ui/AppInput';
import PriorityPicker from './PriorityPicker';

interface Props {
  /** Начальные значения: пустая форма для создания или данные задачи для редактирования. */
  initialValues?: Partial<TaskFormValues>;
  submitLabel: string;
  onSubmit: (values: TaskFormValues) => void | Promise<void>;
  /** Вызывается при каждом изменении полей (используется для черновика). */
  onValuesChange?: (values: TaskFormValues) => void;
  /** Идёт отправка на сервер: кнопка заблокирована и показывает «Сохранение…». */
  isSubmitting?: boolean;
  /** Сообщение об ошибке отправки (сеть, 400, 500). */
  submitError?: string | null;
}

/** Единая форма: создание и редактирование. Состояние и валидация — в useTaskForm. */
export default function TaskForm({
  initialValues,
  submitLabel,
  onSubmit,
  onValuesChange,
  isSubmitting = false,
  submitError = null,
}: Props) {
  const { colors } = useTheme();
  const { fields, errors, setField, submit } = useTaskForm({
    initialValues,
    onSubmit,
    onValuesChange,
  });

  return (
    <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <AppInput
        label="Название"
        value={fields.title}
        onChangeText={(title) => setField('title', title)}
        placeholder="Например, подготовить доклад"
        error={errors.title}
      />
      <AppInput
        label="Предмет"
        value={fields.subject}
        onChangeText={(subject) => setField('subject', subject)}
        placeholder="Например, История"
        error={errors.subject}
      />
      <PriorityPicker value={fields.priority} onChange={(priority) => setField('priority', priority)} />
      <AppInput
        label="Срок сдачи (необязательно)"
        value={fields.dueDate}
        onChangeText={(dueDate) => setField('dueDate', dueDate)}
        placeholder="ГГГГ-ММ-ДД"
        keyboardType="numbers-and-punctuation"
        autoCorrect={false}
        autoCapitalize="none"
        error={errors.dueDate}
      />
      <AppInput
        label="Описание (необязательно)"
        value={fields.description}
        onChangeText={(description) => setField('description', description)}
        placeholder="Что именно нужно сделать"
        multiline
        numberOfLines={3}
        textAlignVertical="top"
        style={styles.multiline}
      />
      {submitError ? (
        <Text style={[styles.error, { color: colors.danger }]} accessibilityRole="alert">
          {submitError}
        </Text>
      ) : null}
      <AppButton
        label={isSubmitting ? 'Сохранение…' : submitLabel}
        onPress={() => {
          if (!isSubmitting) void submit();
        }}
        disabled={isSubmitting}
        style={styles.submit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1, gap: spacing.md - 2 },
  submit: { marginTop: spacing.sm },
  multiline: { minHeight: 84 },
  error: { fontSize: 14 },
});
