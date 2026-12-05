import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import AppButton from '../../src/components/ui/AppButton';
import AppInput from '../../src/components/ui/AppInput';
import Screen from '../../src/components/ui/Screen';
import { isDemoApi } from '../../src/api/auth';
import { DEMO_LOGIN, DEMO_PASSWORD } from '../../src/api/mockServer';
import { useAuth } from '../../src/auth/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { fontSize, radius, spacing } from '../../src/theme/spacing';

export default function LoginScreen() {
  const { signIn, sessionNotice } = useAuth();
  const { colors } = useTheme();

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // ref защищает от повторной отправки, даже если нажатие пришло раньше ререндера с disabled
  const submittingRef = useRef(false);

  const validate = (): boolean => {
    const nextLoginError = login.trim() ? undefined : 'Введите логин';
    const nextPasswordError = password ? undefined : 'Введите пароль';
    setLoginError(nextLoginError);
    setPasswordError(nextPasswordError);
    return !nextLoginError && !nextPasswordError;
  };

  const handleSubmit = async () => {
    if (submittingRef.current) return;
    setFormError(null);
    if (!validate()) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      await signIn({ login: login.trim(), password });
      // Дальше корневой layout сам откроет защищённый раздел (app)
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Не удалось войти. Попробуйте ещё раз.');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen scroll contentStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.icon}>🎓</Text>
          <Text style={[styles.title, { color: colors.text }]}>Campus Planner</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Войдите, чтобы открыть планировщик задач
          </Text>
        </View>

        {isDemoApi() ? (
          <View style={[styles.notice, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
              Демо-режим: адрес сервера не задан. Логин {DEMO_LOGIN}, пароль {DEMO_PASSWORD}.
            </Text>
          </View>
        ) : null}

        {sessionNotice && !formError ? (
          <View style={[styles.notice, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.noticeText, { color: colors.textSecondary }]}>{sessionNotice}</Text>
          </View>
        ) : null}

        <AppInput
          label="Логин"
          value={login}
          onChangeText={(text) => {
            setLogin(text);
            if (loginError) setLoginError(undefined);
          }}
          error={loginError}
          placeholder="Ваш логин"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          returnKeyType="next"
          editable={!isSubmitting}
        />

        <AppInput
          label="Пароль"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (passwordError) setPasswordError(undefined);
          }}
          error={passwordError}
          placeholder="Ваш пароль"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
          editable={!isSubmitting}
        />

        {formError ? (
          <View
            accessibilityRole="alert"
            style={[styles.errorBox, { borderColor: colors.danger, backgroundColor: colors.card }]}
          >
            <Text style={[styles.errorText, { color: colors.danger }]}>{formError}</Text>
          </View>
        ) : null}

        <AppButton
          label={isSubmitting ? 'Вход…' : 'Войти'}
          onPress={handleSubmit}
          disabled={isSubmitting}
        />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', paddingTop: spacing.xl },
  header: { alignItems: 'center', gap: spacing.xs, marginBottom: spacing.sm },
  icon: { fontSize: 48 },
  title: { fontSize: fontSize.xl, fontWeight: '700' },
  subtitle: { fontSize: fontSize.md, textAlign: 'center' },
  notice: { padding: 12, borderRadius: radius.md, borderWidth: 1 },
  noticeText: { fontSize: fontSize.sm },
  errorBox: { padding: 12, borderRadius: radius.md, borderWidth: 1.5 },
  errorText: { fontSize: fontSize.md, fontWeight: '600' },
});
