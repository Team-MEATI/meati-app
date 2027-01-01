import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'meati.accessToken';

// expo-secure-store 는 웹을 지원하지 않아서(빈 모듈) 웹 개발 확인용으로만 localStorage 를 쓴다.
const isWeb = Platform.OS === 'web';
const canUseLocalStorage = () => isWeb && typeof localStorage !== 'undefined';

// 로그인·로그아웃하면 사용자별 데이터(냉장고 등)를 다시 불러오도록 알린다.
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

/** 토큰이 저장되거나 지워질 때마다 불린다. 돌려준 함수를 부르면 구독을 끊는다 */
export function onTokenChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function getToken(): Promise<string | null> {
  if (isWeb) return canUseLocalStorage() ? localStorage.getItem(KEY) : null;
  return SecureStore.getItemAsync(KEY);
}

export async function setToken(token: string): Promise<void> {
  if (isWeb) {
    if (canUseLocalStorage()) localStorage.setItem(KEY, token);
  } else {
    await SecureStore.setItemAsync(KEY, token);
  }
  notify();
}

export async function clearToken(): Promise<void> {
  if (isWeb) {
    if (canUseLocalStorage()) localStorage.removeItem(KEY);
  } else {
    await SecureStore.deleteItemAsync(KEY);
  }
  notify();
}
