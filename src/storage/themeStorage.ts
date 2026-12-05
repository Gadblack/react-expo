import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeName } from '../theme/colors';

const THEME_KEY = '@campus-planner/theme';

export async function loadTheme(): Promise<ThemeName | null> {
  try {
    const raw = await AsyncStorage.getItem(THEME_KEY);
    return raw === 'light' || raw === 'dark' ? raw : null;
  } catch {
    return null;
  }
}

export async function saveTheme(theme: ThemeName): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_KEY, theme);
  } catch {
    // игнорируем
  }
}
