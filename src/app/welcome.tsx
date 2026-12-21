import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AuthButton } from '@/components/auth/auth-button';
import { WelcomeArt } from '@/components/auth/welcome-art';
import { FontFamily } from '@/constants/theme';
import { routeAfterAuth } from '@/lib/post-auth';

// Figma: AU-09_Welcome (가입 완료 후 환영 화면)
// 회원가입 → 자동 로그인 → 이 화면 → GET /users/me 로 설문 여부 확인 (신규 가입자는 OB-04 로 간다)
export default function WelcomeScreen() {
  const [loading, setLoading] = useState(false);

  async function onStart() {
    setLoading(true);
    try {
      await routeAfterAuth();
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearGradient colors={['#FF824A', '#FFF0E9']} style={styles.root}>
      <StatusBar style="dark" />
      <WelcomeArt />

      <View style={styles.textBlock}>
        <Text style={styles.title}>{'Welcome to\nMEATI! 🎉'}</Text>
        <Text style={styles.subtitle}>You&apos;re all set. Let&apos;s start grilling.</Text>
      </View>

      <View style={styles.footer}>
        <AuthButton label="Start Exploring" onPress={onStart} loading={loading} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  textBlock: { position: 'absolute', top: 107.72, left: 23.84, right: 24, gap: 4 },
  title: { fontSize: 32, lineHeight: 39.7, fontFamily: FontFamily.extraBold, color: '#7F0500', letterSpacing: -0.64 },
  subtitle: { fontSize: 18, lineHeight: 22.3, fontFamily: FontFamily.medium, color: '#792B00', letterSpacing: -0.36 },
  footer: { position: 'absolute', left: 23.84, right: 24, bottom: 44 },
});
