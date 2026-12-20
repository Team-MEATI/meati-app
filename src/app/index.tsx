import { router } from 'expo-router';
import { useEffect } from 'react';

import { getToken } from '@/lib/token-storage';

import SplashScreen from './splash';

// 스플래시를 잠깐 보여준 뒤 이동한다.
// TODO: 온보딩 화면이 생기면 최초 실행 시 온보딩으로 보낸다. (Flow 1)
const SPLASH_DURATION_MS = 2000;

export default function Index() {
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      // 저장된 토큰이 있으면 로그인 건너뛰고 Home, 없으면 로그인 화면
      const token = await getToken();
      if (!cancelled) router.replace(token ? '/home' : '/login');
    }, SPLASH_DURATION_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return <SplashScreen />;
}
