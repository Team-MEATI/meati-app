import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AuthWordmark } from '@/components/auth/auth-header';
import { AuthButton } from '@/components/auth/auth-button';
import { AuthField } from '@/components/auth/auth-field';
import { PasswordRules, isPasswordValid } from '@/components/auth/password-rules';
import { AuthColors } from '@/constants/auth-theme';
import { FontFamily } from '@/constants/theme';
import { ApiError } from '@/lib/api';
import { login, signup } from '@/lib/auth-api';
import { routeAfterAuth } from '@/lib/post-auth';
import { showGoogleComingSoon } from '@/lib/google-auth';

// Figma: AU-05_SignUp_Default ~ AU-08_SignUp_PwMismatch (402 x 874 기준)
const FLAME = require('../../assets/images/auth/signup-flame.svg');
const GOOGLE = require('../../assets/images/auth/icon-google.svg');
const ARROW_LEFT = require('../../assets/images/ui/icon-arrow-left.svg');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpScreen() {
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const mismatch = confirm.length > 0 && confirm !== password;
  const canSubmit =
    nickname.trim().length > 0 && EMAIL_RE.test(email.trim()) && isPasswordValid(password) && confirm === password;

  async function onSignUp() {
    if (!canSubmit) {
      setSubmitError(
        !nickname.trim()
          ? 'Please enter a nickname.'
          : !EMAIL_RE.test(email.trim())
            ? 'Please enter a valid email.'
            : !isPasswordValid(password)
              ? 'Password does not meet the requirements.'
              : "Passwords don't match.",
      );
      return;
    }
    setLoading(true);
    setSubmitError(null);
    try {
      await signup(nickname.trim(), email.trim(), password);
      // 가입 직후 바로 로그인 → 취향 설문(OB-04~06) → AU-09 Welcome → 홈
      await login(email.trim(), password);
      await routeAfterAuth();
    } catch (e) {
      setSubmitError(e instanceof ApiError ? e.message : 'Something went wrong.');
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
        <View style={styles.header}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/login'))}
            hitSlop={14}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={styles.back}
          >
            <Image source={ARROW_LEFT} contentFit="contain" style={styles.backIcon} />
          </Pressable>
          <View style={styles.wordmark}>
            <AuthWordmark />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.title}>
            <Image source={FLAME} contentFit="contain" style={styles.flame} />
            <Text style={styles.heading}>Create your account 🎉</Text>
            <Text style={styles.subheading}>Let’s get you started.</Text>
          </View>

          <View style={styles.form}>
            <AuthField icon="user" value={nickname} onChangeText={setNickname} placeholder="Nickname" autoCorrect={false} />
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
              textContentType="newPassword"
            />
            <PasswordRules value={password} />
            <AuthField
              icon="lock"
              secure
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Confirm Password"
              autoCapitalize="none"
              textContentType="newPassword"
              invalid={mismatch}
              onSubmitEditing={onSignUp}
            />
            <Text style={styles.errorText}>{mismatch ? "Passwords don't match." : (submitError ?? ' ')}</Text>
          </View>

          <View style={styles.actions}>
            <AuthButton label="Sign up" onPress={onSignUp} loading={loading} />

            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.dividerText}>or Sign up with</Text>
              <View style={styles.line} />
            </View>

            {/* TODO(2차): Google 가입 연동. 1차 시연은 안내만 띄운다 */}
            <AuthButton variant="outline" label="Log in with Google" icon={GOOGLE} onPress={showGoogleComingSoon} />

            <Text style={styles.switch}>
              Already have an account?{' '}
              <Link href="/login" replace style={styles.switchLink}>
                Log in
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
  header: { height: 156.5 },
  back: { position: 'absolute', left: 20, top: 73.5 },
  // 시안에서도 arrow_icon/left 에셋을 180° 회전해서 사용한다
  backIcon: { width: 18, height: 18, transform: [{ rotate: '180deg' }] },
  wordmark: { position: 'absolute', top: 60.75, left: 0, right: 0, alignItems: 'center' },
  card: {
    flex: 1,
    backgroundColor: AuthColors.white,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingTop: 23.22,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  title: { alignItems: 'center', gap: 3 },
  flame: { width: 29.945, height: 31.614 },
  heading: { fontSize: 16, lineHeight: 19.2, fontFamily: FontFamily.bold, letterSpacing: -0.08, color: AuthColors.ink },
  subheading: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 14.4, letterSpacing: -0.06, color: AuthColors.secondaryText },
  form: { marginTop: 29, gap: 14 },
  errorText: {
    textAlign: 'right',
    fontSize: 11,
    lineHeight: 13.2,
    fontFamily: FontFamily.medium,
    letterSpacing: -0.055,
    color: AuthColors.errorText,
    marginTop: -6,
  },
  actions: { marginTop: 12, gap: 18 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { flex: 1, height: 1, backgroundColor: AuthColors.dividerLine },
  dividerText: { fontSize: 11, lineHeight: 13.2, fontFamily: FontFamily.medium, color: AuthColors.dividerText },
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
