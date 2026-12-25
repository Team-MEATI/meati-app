import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthButton } from '@/components/auth/auth-button';
import { AuthColors } from '@/constants/auth-theme';
import { FontFamily } from '@/constants/theme';
import { HOME_ROUTE, resetTo } from '@/lib/post-auth';

// Figma: AU-10_Guest_Modal (402 x 874 기준) — 로그인 화면 위에 올라오는 하단 시트
const MASCOT = require('../../assets/images/auth/guest-mascot.svg');
// 공통 아이콘을 색만 바꿔 쓴다
const CHECK = require('../../assets/images/ui/icon-check.svg');
const LOCK = require('../../assets/images/ui/icon-lock.svg');

const FEATURES = [
  { label: 'Scan meat labels', locked: false },
  { label: 'Browse recipes & timers', locked: false },
  { label: 'Find BBQs on the map', locked: false },
  { label: 'Save favourites', locked: true },
  { label: 'Post in Community', locked: true },
];

export default function GuestModal() {
  const close = () => (router.canGoBack() ? router.back() : router.replace('/login'));

  return (
    <View style={styles.root}>
      {/* 바깥(어두운 영역)을 누르면 닫힌다 */}
      <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close" />

      <View style={styles.sheet}>
        <View style={styles.grabber} />

        <View style={styles.header}>
          <Image source={MASCOT} contentFit="contain" style={styles.mascot} />
          <View style={styles.headerText}>
            <Text style={styles.title}>Continue as Guest?</Text>
            <Text style={styles.subtitle}>Explore MEATI without an account. Some features need a free account.</Text>
          </View>
        </View>

        <View style={styles.list}>
          {FEATURES.map((f) => (
            <View key={f.label} style={styles.row}>
              <View style={[styles.iconWrap, f.locked ? styles.iconLocked : styles.iconOk]}>
                <Image
                  source={f.locked ? LOCK : CHECK}
                  contentFit="contain"
                  tintColor={f.locked ? '#787878' : '#FF590F'}
                  style={styles.icon}
                />
              </View>
              <Text style={[styles.rowLabel, f.locked && styles.rowLabelLocked]}>{f.label}</Text>
              {f.locked && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Account</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <AuthButton label="Create Account" onPress={() => router.replace('/signup')} />
          <Pressable
            onPress={() => resetTo(HOME_ROUTE)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.guestButton, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.guestLabel}>Continue as Guest</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0, 0, 0, 0.6)' },
  sheet: {
    backgroundColor: AuthColors.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 14.55,
    paddingHorizontal: 20,
    paddingBottom: 50,
  },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: '#D1D1D1' },
  header: { marginTop: 28.7, flexDirection: 'row', alignItems: 'center', gap: 29 },
  mascot: { width: 58.7, height: 57 },
  headerText: { flex: 1, gap: 3 },
  title: { fontSize: 22, lineHeight: 27.3, fontFamily: FontFamily.bold, letterSpacing: -0.44, color: AuthColors.ink },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18.2, letterSpacing: -0.065, color: '#7A6A5E' },
  list: {
    marginTop: 28,
    padding: 16,
    gap: 12,
    borderRadius: 20,
    backgroundColor: '#F5F5F7',
    opacity: 0.7,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  iconOk: { backgroundColor: '#FFEBE2' },
  iconLocked: { backgroundColor: '#E9E9E9' },
  icon: { width: 14, height: 14 },
  rowLabel: { flex: 1, fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 16.8, color: AuthColors.ink },
  rowLabelLocked: { color: '#A1A1A1' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, backgroundColor: '#FDEBDF' },
  badgeText: { fontSize: 11, lineHeight: 13.2, fontFamily: FontFamily.semiBold, color: AuthColors.primary },
  actions: { marginTop: 19, gap: 14 },
  guestButton: {
    height: 49,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: AuthColors.fieldBorder,
    backgroundColor: AuthColors.white,
  },
  guestLabel: { fontSize: 16, lineHeight: 20.5, fontFamily: FontFamily.medium, letterSpacing: -0.24, color: '#4E3F37' },
});
