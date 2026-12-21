import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// 토큰 외에 기기에 남겨 둘 작은 값(플래그 등) 저장소. token-storage 와 같은 방식.
// expo-secure-store 는 웹을 지원하지 않아서 웹 개발 확인용으로만 localStorage 를 쓴다.
const isWeb = Platform.OS === 'web';
const canUseLocalStorage = () => isWeb && typeof localStorage !== 'undefined';

export async function getItem(key: string): Promise<string | null> {
  if (isWeb) return canUseLocalStorage() ? localStorage.getItem(key) : null;
  return SecureStore.getItemAsync(key);
}

export async function setItem(key: string, value: string): Promise<void> {
  if (isWeb) {
    if (canUseLocalStorage()) localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function removeItem(key: string): Promise<void> {
  if (isWeb) {
    if (canUseLocalStorage()) localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

/* ---------------------------------------------------------------------------------------------- */
/* 온보딩 인트로(OB-01~03)를 본 적 있는지 — 앱 최초 실행 시에만 인트로를 보여주기 위해 쓴다              */
/* ---------------------------------------------------------------------------------------------- */

const INTRO_SEEN_KEY = 'meati.introSeen';

export async function hasSeenIntro() {
  return (await getItem(INTRO_SEEN_KEY)) === 'true';
}

export function markIntroSeen() {
  return setItem(INTRO_SEEN_KEY, 'true');
}

export function resetIntroSeen() {
  return removeItem(INTRO_SEEN_KEY);
}
