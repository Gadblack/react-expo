import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Appearance } from 'react-native';
import { loadTheme, saveTheme } from '../storage/themeStorage';
import { ThemeColors, ThemeName, themes } from '../theme/colors';

interface ThemeContextValue {
  theme: ThemeName;
  colors: ThemeColors;
  /** false, пока тема читается из AsyncStorage. */
  isLoaded: boolean;
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>('light');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadTheme().then((saved) => {
      if (!active) return;
      // Сохранённый выбор важнее; если его нет — берём тему системы
      if (saved) setThemeState(saved);
      else if (Appearance.getColorScheme() === 'dark') setThemeState('dark');
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const setTheme = useCallback((next: ThemeName) => {
    setThemeState(next);
    saveTheme(next);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, colors: themes[theme], isLoaded, setTheme }),
    [theme, isLoaded, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme должен использоваться внутри ThemeProvider');
  return ctx;
}
