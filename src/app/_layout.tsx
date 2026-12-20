import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';

// 웹 SSR 에서는 hydration 전까지 light 로 맞춰주는 훅을 쓴다. (react-native 의 useColorScheme 을 직접 쓰면 hydration 경고가 난다)
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        {/* 로그인 화면 위에 반투명으로 올라오는 하단 시트 */}
        <Stack.Screen
          name="guest-modal"
          options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }}
        />
      </Stack>
    </ThemeProvider>
  );
}
