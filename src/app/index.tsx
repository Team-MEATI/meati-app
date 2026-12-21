import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { hasSeenIntro } from '@/lib/app-storage';
import { DEMO_MODE } from '@/lib/demo';
import { routeAfterAuth } from '@/lib/post-auth';
import { getToken } from '@/lib/token-storage';

import SplashScreen from './splash';

// 스플래시를 잠깐 보여준 뒤 이동한다. (Flow 1)
//   최초 실행(인트로를 본 적 없음) → 온보딩 인트로 OB-01~03
//   토큰 있음                      → GET /users/me 로 설문 여부 확인 후 OB-04 또는 홈
//   토큰 없음                      → 로그인
// 시연 모드에서는 인트로를 매번 보여주고, 스플래시를 길게 누르면 시연 패널이 열린다.
const SPLASH_DURATION_MS = 2000;

export default function Index() {
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const [seenIntro, token] = await Promise.all([hasSeenIntro(), getToken()]);
      if (cancelled) return;

      if (DEMO_MODE || !seenIntro) router.replace('/onboarding');
      else if (token) await routeAfterAuth();
      else router.replace('/login');
    }, SPLASH_DURATION_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  if (!DEMO_MODE) return <SplashScreen />;

  return (
    // 길게 누르면 화면이 바뀌면서 이 컴포넌트가 사라지므로 위의 타이머도 함께 취소된다
    <Pressable style={styles.fill} onLongPress={() => router.replace('/demo')} delayLongPress={600} accessible={false}>
      <SplashScreen />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
