import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import AppButton from '../../src/components/ui/AppButton';
import Screen from '../../src/components/ui/Screen';
import { useAuth } from '../../src/auth/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { ThemeName } from '../../src/theme/colors';
import { fontSize, radius, spacing } from '../../src/theme/spacing';

const OPTIONS: { value: ThemeName; title: string; description: string }[] = [
  { value: 'light', title: 'Светлая', description: 'Светлый фон и тёмный текст' },
  { value: 'dark', title: 'Тёмная', description: 'Тёмный фон и светлый текст' },
];

export default function SettingsScreen() {
  const { theme, colors, setTheme } = useTheme();
  const { user, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    // Удаляет токен из SecureStore и очищает сессию; корневой layout откроет экран входа
    await signOut();
  };

  const userName = user?.name ?? user?.login ?? user?.email ?? 'Пользователь';

  return (
    <Screen scroll contentStyle={styles.content}>
      <Text style={[styles.section, { color: colors.textSecondary }]}>Тема оформления</Text>

      {OPTIONS.map((option) => {
        const selected = theme === option.value;
        return (
          <Pressable
            key={option.value}
            onPress={() => setTheme(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            style={[
              styles.option,
              {
                backgroundColor: colors.card,
                borderColor: selected ? colors.primary : colors.border,
              },
            ]}
          >
            <View style={styles.optionText}>
              <Text style={[styles.optionTitle, { color: colors.text }]}>{option.title}</Text>
              <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                {option.description}
              </Text>
            </View>
            <View style={[styles.radio, { borderColor: selected ? colors.primary : colors.textMuted }]}>
              {selected && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}
            </View>
          </Pressable>
        );
      })}

      <Text style={[styles.section, styles.accountSection, { color: colors.textSecondary }]}>
        Аккаунт
      </Text>
      <View style={[styles.account, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.optionTitle, { color: colors.text }]}>{userName}</Text>
        {user?.login && user.login !== userName ? (
          <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
            {user.login}
          </Text>
        ) : null}
      </View>
      <AppButton
        label={isSigningOut ? 'Выход…' : 'Выйти'}
        variant="secondary"
        onPress={handleSignOut}
        disabled={isSigningOut}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 10 },
  section: { fontSize: fontSize.sm, fontWeight: '600', marginBottom: spacing.xs },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    gap: 12,
  },
  accountSection: { marginTop: spacing.md },
  account: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1 },
  optionText: { flex: 1 },
  optionTitle: { fontSize: 16, fontWeight: '600' },
  optionDescription: { fontSize: fontSize.sm, marginTop: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
});
