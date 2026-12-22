import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { AuthButton } from '@/components/auth/auth-button';
import { WelcomeArt } from '@/components/auth/welcome-art';
import { FontFamily } from '@/constants/theme';
import { HOME_ROUTE } from '@/lib/post-auth';

// Figma: AU-09_Welcome (취향 설문 완료 후 환영 화면)
// 취향 설문(OB-04~06) 저장 → 이 화면 → 홈
export default function WelcomeScreen() {
  return (
    <LinearGradient colors={['#FF824A', '#FFF0E9']} style={styles.root}>
      <StatusBar style="dark" />
      <WelcomeArt />

      <View style={styles.textBlock}>
        <Text style={styles.title}>{'Welcome to\nMEATI! 🎉'}</Text>
        <Text style={styles.subtitle}>You&apos;re all set. Let&apos;s start grilling.</Text>
      </View>

      <View style={styles.footer}>
        <AuthButton label="Start Exploring" onPress={() => router.replace(HOME_ROUTE)} />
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
