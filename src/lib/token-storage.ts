import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'meati.accessToken';

// expo-secure-store 는 웹을 지원하지 않아서(빈 모듈) 웹 개발 확인용으로만 localStorage 를 쓴다.
const isWeb = Platform.OS === 'web';
const canUseLocalStorage = () => isWeb && typeof localStorage !== 'undefined';

export async function getToken(): Promise<string | null> {
  if (isWeb) return canUseLocalStorage() ? localStorage.getItem(KEY) : null;
  return SecureStore.getItemAsync(KEY);
}

export async function setToken(token: string): Promise<void> {
  if (isWeb) {
    if (canUseLocalStorage()) localStorage.setItem(KEY, token);
    return;
  }
  await SecureStore.setItemAsync(KEY, token);
}

export async function clearToken(): Promise<void> {
  if (isWeb) {
    if (canUseLocalStorage()) localStorage.removeItem(KEY);
    return;
  }
  await SecureStore.deleteItemAsync(KEY);
}
