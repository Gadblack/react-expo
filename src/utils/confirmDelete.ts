import { Alert, Platform } from 'react-native';

/**
 * Запрашивает подтверждение удаления. Возвращает true только если пользователь нажал «Удалить».
 * Отмена, нажатие вне окна и системная кнопка «Назад» дают false.
 */
export function confirmTaskDeletion(title: string): Promise<boolean> {
  const message = `«${title}» будет удалена из списка. Сразу после удаления её можно вернуть кнопкой «Отменить».`;

  // В react-native-web Alert.alert ничего не показывает — используем окно браузера
  if (Platform.OS === 'web') {
    const browser = globalThis as { confirm?: (text: string) => boolean };
    return Promise.resolve(typeof browser.confirm === 'function' ? browser.confirm(message) : false);
  }

  return new Promise((resolve) => {
    Alert.alert(
      'Удалить запись?',
      message,
      [
        { text: 'Отмена', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Удалить', style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
