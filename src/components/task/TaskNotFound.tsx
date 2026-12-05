import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import EmptyState from '../ui/EmptyState';
import Screen from '../ui/Screen';

/** Заглушка для случая, когда задачи с таким id нет. */
export default function TaskNotFound() {
  const goToList = () => {
    // Если история есть — назад, иначе (прямая ссылка) на главную.
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <Screen>
      <View style={styles.center}>
        <EmptyState
          icon="🔍"
          title="Задача не найдена"
          description="Возможно, она была удалена. Вернитесь к списку и выберите другую задачу."
          actionLabel="К списку задач"
          onAction={goToList}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center' },
});
