import { Alert } from 'react-native';

/**
 * 구글 로그인 버튼 핸들러.
 * 서버(POST /auth/google)는 준비됐지만, 구글 로그인은 Expo Go 에서 동작하지 않아 앱 연동은 2차에 한다.
 * 1차 시연에서는 앱이 멈추지 않고 "곧 지원 예정" 안내만 띄운다. (API 명세서 POST /auth/google)
 */
export function showGoogleComingSoon() {
  Alert.alert('Coming soon', 'Google sign-in will be available soon.\nPlease continue with email for now.');
}
