import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AuthButton } from '@/components/auth/auth-button';
import { AuthField } from '@/components/auth/auth-field';
import { LoginHero } from '@/components/auth/login-hero';
import { AuthColors } from '@/constants/auth-theme';
import { FontFamily } from '@/constants/theme';
import { ApiError } from '@/lib/api';
import { login } from '@/lib/auth-api';
import { showGoogleComingSoon } from '@/lib/google-auth';
import { routeAfterAuth } from '@/lib/post-auth';

// Figma: AU-01_Login_Default ~ AU-04_Login_Error (402 x 874 기준)
const STEAK = require('../../assets/images/auth/login-steak.png');
const GOOGLE = require('../../assets/images/auth/icon-google.svg');
const GUEST = require('../../assets/images/auth/icon-guest.svg');

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canSubmit = email.trim().length > 0 && password.length > 0;

  async function onLogin() {
    if (!canSubmit) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await login(email.trim(), password);
      // GET /users/me 로 설문 여부를 보고 OB-04 또는 홈으로 보낸다 (이슈 #24)
      await routeAfterAuth();
    } catch (e) {
      // 입력값은 유지하고 에러 메시지만 노출한다 (Flow 1: AU-E 로그인 에러)
      setError(e instanceof ApiError && e.status === 401 ? 'Wrong password. Please try again.' : (e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <LoginHero />

        <View style={styles.card}>
          <View style={styles.title}>
            <Image source={STEAK} contentFit="contain" style={styles.steak} />
            <Text style={styles.heading}>Ready to grill? 🔥</Text>
            <Text style={styles.subheading}>Sign in to continue.</Text>
          </View>

          <View style={styles.form}>
            <AuthField
              icon="mail"
              value={email}
              onChangeText={setEmail}
              placeholder="Email address"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
            />
            <AuthField
              icon="lock"
              secure
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
              invalid={!!error}
              onSubmitEditing={onLogin}
            />
            {error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : (
              <Text style={styles.forgot} onPress={() => {}}>
                Forgot password?
              </Text>
            )}
          </View>

          <View style={styles.actions}>
            <AuthButton label="Log In" onPress={onLogin} loading={loading} />

            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.dividerText}>or Continue with</Text>
              <View style={styles.line} />
            </View>

            <View style={styles.socials}>
              {/* TODO(2차): Google 로그인 연동. 1차 시연은 안내만 띄운다 */}
              <AuthButton variant="outline" label="Continue with Google" icon={GOOGLE} onPress={showGoogleComingSoon} />
              <AuthButton
                variant="outline"
                label="Continue as Guest"
                icon={GUEST}
                iconSize={{ width: 12, height: 14.25 }}
                onPress={() => router.push('/guest-modal')}
              />
            </View>

            <Text style={styles.switch}>
              New here?{' '}
              <Link href="/signup" style={styles.switchLink}>
                Sign Up
              </Link>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AuthColors.headerBackground },
  scroll: { flexGrow: 1 },
  card: {
    flex: 1,
    backgroundColor: AuthColors.white,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingTop: 19.78,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  title: { alignItems: 'center', gap: 3 },
  steak: { width: 24, height: 30.2 },
  heading: { fontSize: 16, lineHeight: 19.2, fontFamily: FontFamily.bold, letterSpacing: -0.08, color: AuthColors.ink },
  subheading: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 14.4, letterSpacing: -0.06, color: AuthColors.secondaryText },
  form: { marginTop: 23, gap: 10 },
  forgot: {
    textAlign: 'right',
    fontSize: 11,
    lineHeight: 13.2,
    fontFamily: FontFamily.medium,
    letterSpacing: -0.055,
    color: AuthColors.primary,
  },
  errorText: {
    textAlign: 'right',
    fontSize: 11,
    lineHeight: 13.2,
    fontFamily: FontFamily.medium,
    letterSpacing: -0.055,
    color: AuthColors.errorText,
  },
  actions: { marginTop: 23.5, gap: 18 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { flex: 1, height: 1, backgroundColor: AuthColors.dividerLine },
  dividerText: { fontSize: 11, lineHeight: 13.2, fontFamily: FontFamily.medium, color: AuthColors.dividerText },
  socials: { gap: 14 },
  switch: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 14.4,
    fontFamily: FontFamily.medium,
    letterSpacing: -0.06,
    color: AuthColors.secondaryText,
  },
  switchLink: { color: AuthColors.primary, textDecorationLine: 'underline' },
});
