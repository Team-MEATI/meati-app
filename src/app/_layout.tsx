import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { FontAssets } from '@/constants/theme';
// 웹 SSR 에서는 hydration 전까지 light 로 맞춰주는 훅을 쓴다. (react-native 의 useColorScheme 을 직접 쓰면 hydration 경고가 난다)
import { useColorScheme } from '@/hooks/use-color-scheme';

// 폰트가 준비될 때까지 네이티브 스플래시를 유지한다 (글꼴이 바뀌며 깜빡이는 것 방지)
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts(FontAssets);

  useEffect(() => {
    // 로드에 실패해도 시스템 폰트로 앱은 띄운다
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        {/* 하단 탭 (홈·레시피·커뮤니티·맵). 뒤로 가기로 로그인/온보딩에 돌아가지 않도록 replace 로 진입한다 */}
        <Stack.Screen name="(tabs)" />
        {/* 탭 바 가운데 스캔 버튼 → 탭 바 없이 아래에서 올라온다 (아래로 쓸어서 닫기) */}
        <Stack.Screen name="scan" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        {/* 촬영 후 분석 → 결과. 스캔 모달 위에 쌓여야 해서 모달 계열로 띄운다 */}
        <Stack.Screen name="scan-analyzing" options={{ presentation: 'fullScreenModal', animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="scan-result" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
        {/* 라벨을 못 읽었을 때 → 다시 찍기 / 갤러리 사진 자르기. 자르는 중 쓸어서 닫히지 않게 한다 */}
        <Stack.Screen name="scan-fail" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
        <Stack.Screen name="scan-crop" options={{ presentation: 'fullScreenModal', animation: 'fade', gestureEnabled: false }} />
        {/* 부위 바꾸기 시트에 없을 때 직접 검색. 결과 화면(모달) 위에 쌓인다 */}
        <Stack.Screen name="cut-search" options={{ presentation: 'fullScreenModal', animation: 'slide_from_right' }} />
        {/* 로그인 화면 위에 반투명으로 올라오는 하단 시트 */}
        <Stack.Screen
          name="guest-modal"
          options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }}
        />
      </Stack>
    </ThemeProvider>
  );
}
