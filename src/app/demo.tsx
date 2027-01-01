import { router, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FontFamily, Palette } from '@/constants/theme';
import { API_URL } from '@/lib/api';
import { hasSeenIntro, resetIntroSeen } from '@/lib/app-storage';
import { DEMO_MODE } from '@/lib/demo';
import { getOnboardingDraft, resetOnboardingDraft } from '@/lib/onboarding-draft';
import { HOME_ROUTE, resolvePostAuthRoute } from '@/lib/post-auth';
import { clearToken, getToken } from '@/lib/token-storage';
import { fetchMyProfile, savePreferences, type UserProfile } from '@/lib/users-api';

/**
 * 데모데이 시연 패널 (/demo)
 * 시연 모드(EXPO_PUBLIC_DEMO_MODE=true)에서 스플래시나 빈 화면 글자를 길게 누르면 열린다.
 * - 지금 상태: 서버 주소, 토큰, 인트로 본 적 있는지, GET /users/me 결과
 * - 처음부터 다시: 토큰·인트로 기록·설문 임시값을 지우고 스플래시부터
 * - 화면 바로가기: 흐름 중간 화면으로 바로 이동
 * - 설문 완료 처리: PATCH 로 onboardingCompleted 를 true 로 만들어 "설문 끝난 계정 → 홈" 흐름을 보여줄 때
 */
const SHORTCUTS: { label: string; href: Href }[] = [
  { label: 'SP-01 스플래시 (처음 흐름)', href: '/' },
  { label: 'OB-01~03 온보딩 인트로', href: '/onboarding' },
  { label: 'AU-01 로그인', href: '/login' },
  { label: 'AU-05 회원가입', href: '/signup' },
  { label: 'AU-09 환영 (설문 완료)', href: '/welcome' },
  { label: 'OB-04 언어 선택', href: '/setup/language' },
  { label: 'OB-05 굽기 취향', href: '/setup/doneness' },
  { label: 'OB-06 마트 선택', href: '/setup/mart' },
  { label: 'HM-01 홈 (하단 탭)', href: '/home' },
  { label: 'MT-01 라벨 스캔', href: '/scan' },
  { label: 'MT-02 스캔 실패 (분석부터)', href: '/scan-analyzing?fail=1' },
];

type Status = {
  token: boolean;
  introSeen: boolean;
  me: UserProfile | null;
  meError: string | null;
};

async function loadStatus(): Promise<Status> {
  const [token, introSeen] = await Promise.all([getToken(), hasSeenIntro()]);
  let me: UserProfile | null = null;
  let meError: string | null = null;
  if (token) {
    try {
      me = await fetchMyProfile();
    } catch (e) {
      meError = (e as Error).message;
    }
  }
  return { token: !!token, introSeen, me, meError };
}

export default function DemoPanel() {
  const [status, setStatus] = useState<Status | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = useCallback(() => {
    loadStatus().then(setStatus);
  }, []);

  useEffect(() => {
    loadStatus().then(setStatus);
  }, []);

  const restart = async () => {
    await Promise.all([clearToken(), resetIntroSeen()]);
    resetOnboardingDraft();
    router.replace('/');
  };

  const logout = async () => {
    await clearToken();
    setMessage('로그아웃했습니다.');
    refresh();
  };

  // 시연 모드에서는 항상 OB-04 로 가므로, 실제 분기 결과를 보여주려면 여기서 확인한다
  const checkRealBranch = async () => {
    setMessage('GET /users/me 확인 중...');
    try {
      const me = await fetchMyProfile();
      setMessage(`onboardingCompleted = ${me.onboardingCompleted} → ${me.onboardingCompleted ? '홈' : 'OB-04'}`);
    } catch (e) {
      setMessage(`실패: ${(e as Error).message}`);
    }
  };

  const completeOnboarding = async () => {
    const d = getOnboardingDraft();
    setMessage('PATCH /users/me/preferences 저장 중...');
    try {
      const me = await savePreferences({
        language: d.language ?? 'ko',
        preferredDoneness: d.preferredDoneness ?? 'medium_rare',
        preferredMarts: d.preferredMarts.length ? d.preferredMarts : ['Woolworths', 'Coles'],
      });
      setMessage(`저장 완료: onboardingCompleted = ${me.onboardingCompleted}`);
      refresh();
    } catch (e) {
      setMessage(`실패: ${(e as Error).message}`);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.h1}>시연 패널</Text>
        {!DEMO_MODE && <Text style={styles.warn}>시연 모드가 꺼져 있습니다. (EXPO_PUBLIC_DEMO_MODE=true)</Text>}

        <Section title="지금 상태">
          <Row k="서버" v={API_URL} />
          <Row k="로그인 토큰" v={status ? (status.token ? '있음' : '없음') : '...'} />
          <Row k="인트로 본 적" v={status ? (status.introSeen ? '있음' : '없음') : '...'} />
          <Row
            k="GET /users/me"
            v={
              !status
                ? '...'
                : status.me
                  ? `${status.me.nickname} · onboardingCompleted=${status.me.onboardingCompleted}`
                  : (status.meError ?? '로그인 안 됨')
            }
          />
          {!!message && <Text style={styles.message}>{message}</Text>}
        </Section>

        <Section title="흐름">
          <Action label="처음부터 다시 (토큰·인트로 기록 삭제 → 스플래시)" onPress={restart} primary />
          <Action label="로그아웃 (토큰만 삭제)" onPress={logout} />
          <Action label="실제 분기 결과 확인 (GET /users/me)" onPress={checkRealBranch} />
          <Action
            label="로그인 후 분기 실행 (시연 모드면 항상 OB-04)"
            onPress={async () => {
              const next = await resolvePostAuthRoute();
              if (next) router.replace(next);
            }}
          />
          <Action label="설문 완료 처리 (PATCH /users/me/preferences)" onPress={completeOnboarding} />
        </Section>

        <Section title="화면 바로가기">
          {SHORTCUTS.map((s) => (
            <Action key={s.label} label={s.label} onPress={() => router.push(s.href)} />
          ))}
        </Section>

        <Action label="닫기 → 홈" onPress={() => router.replace(HOME_ROUTE)} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.h2}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.key}>{k}</Text>
      <Text style={styles.value} selectable>
        {v}
      </Text>
    </View>
  );
}

function Action({ label, onPress, primary }: { label: string; onPress: () => void; primary?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.action, primary && styles.actionPrimary, pressed && { opacity: 0.8 }]}
    >
      <Text style={[styles.actionText, primary && styles.actionTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 20, gap: 24 },
  h1: { fontFamily: FontFamily.bold, fontSize: 22, color: Palette.textPrimary },
  h2: { fontFamily: FontFamily.semiBold, fontSize: 15, color: Palette.textPrimary },
  warn: { fontFamily: FontFamily.medium, fontSize: 13, color: Palette.textBrand },
  section: { gap: 8 },
  row: { flexDirection: 'row', gap: 12 },
  key: { width: 96, fontFamily: FontFamily.medium, fontSize: 13, color: Palette.textMuted },
  value: { flex: 1, fontFamily: FontFamily.medium, fontSize: 13, color: Palette.textPrimary },
  message: { marginTop: 4, fontFamily: FontFamily.medium, fontSize: 13, color: Palette.textBrand },
  action: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    backgroundColor: '#FFFFFF',
  },
  actionPrimary: { backgroundColor: Palette.bgBrand, borderColor: Palette.bgBrand },
  actionText: { fontFamily: FontFamily.medium, fontSize: 14, color: Palette.textPrimary },
  actionTextPrimary: { color: '#FFFFFF' },
});
