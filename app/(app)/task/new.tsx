import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { bannerEntering, bannerExiting, listLayout } from '../../../src/animations/motion';
import AppButton from '../../../src/components/ui/AppButton';
import Screen from '../../../src/components/ui/Screen';
import TaskForm from '../../../src/components/task/TaskForm';
import { useTheme } from '../../../src/context/ThemeContext';
import { useCreateTaskMutation } from '../../../src/features/tasks/useTasksQuery';
import { clearDraft, loadDraft, saveDraft } from '../../../src/storage/draftStorage';
import { radius, spacing } from '../../../src/theme/spacing';
import { TaskFormValues } from '../../../src/types/task';

export default function NewTaskScreen() {
  const createMutation = useCreateTaskMutation();
  const { colors } = useTheme();

  const [draft, setDraft] = useState<TaskFormValues | null>(null); // найденный черновик
  const [draftChecked, setDraftChecked] = useState(false);
  const [initialValues, setInitialValues] = useState<TaskFormValues | undefined>();
  const [formKey, setFormKey] = useState(0); // пересоздаёт форму при восстановлении
  const isSubmitted = useRef(false);

  // При открытии экрана проверяем, есть ли сохранённый черновик
  useEffect(() => {
    let active = true;
    loadDraft().then((saved) => {
      if (!active) return;
      if (saved && (saved.title.trim() || saved.subject.trim())) setDraft(saved);
      setDraftChecked(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleValuesChange = (values: TaskFormValues) => {
    if (!draftChecked || isSubmitted.current) return;
    if (draft) setDraft(null); // пользователь начал вводить заново — предложение больше не нужно
    if (values.title.trim() || values.subject.trim()) saveDraft(values);
    else clearDraft();
  };

  const restoreDraft = () => {
    if (!draft) return;
    setInitialValues(draft);
    setFormKey((key) => key + 1);
    setDraft(null);
  };

  const discardDraft = () => {
    clearDraft();
    setDraft(null);
  };

  const handleSubmit = async (values: TaskFormValues) => {
    if (createMutation.isPending) return;
    try {
      await createMutation.mutateAsync(values);
    } catch {
      // Ошибка показывается под формой (createMutation.error); черновик остаётся
      return;
    }
    isSubmitted.current = true;
    await clearDraft(); // после успешного создания на сервере черновик удаляется
    router.back();
  };

  return (
    <Screen scroll>
      {draft && (
        <Animated.View
          entering={bannerEntering}
          exiting={bannerExiting}
          style={[styles.banner, { backgroundColor: colors.card, borderColor: colors.primary }]}
        >
          <Text style={[styles.bannerTitle, { color: colors.text }]}>Найден черновик</Text>
          <Text style={[styles.bannerText, { color: colors.textSecondary }]}>
            {draft.title.trim() || 'Без названия'}
            {draft.subject.trim() ? ` · ${draft.subject.trim()}` : ''}
          </Text>
          <View style={styles.bannerActions}>
            <View style={styles.flex}>
              <AppButton label="Восстановить" onPress={restoreDraft} />
            </View>
            <View style={styles.flex}>
              <AppButton label="Удалить" variant="secondary" onPress={discardDraft} />
            </View>
          </View>
        </Animated.View>
      )}

      {/* layout: форма плавно сдвигается, когда плашка черновика появляется или исчезает */}
      <Animated.View layout={listLayout}>
        <TaskForm
          key={formKey}
          initialValues={initialValues}
          submitLabel="Создать задачу"
          onSubmit={handleSubmit}
          onValuesChange={handleValuesChange}
          isSubmitting={createMutation.isPending}
          submitError={createMutation.error?.message ?? null}
        />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { padding: 14, borderRadius: radius.md, borderWidth: 1.5, gap: 6 },
  bannerTitle: { fontSize: 15, fontWeight: '700' },
  bannerText: { fontSize: 14 },
  bannerActions: { flexDirection: 'row', gap: spacing.sm + 2, marginTop: spacing.sm },
  flex: { flex: 1 },
});
