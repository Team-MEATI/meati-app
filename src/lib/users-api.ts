import { apiFetch } from './api';

// API 명세서 "사용자 API (취향 설문)"
export type Language = 'ko' | 'ja' | 'zh' | 'en';
export type Doneness = 'rare' | 'medium_rare' | 'medium' | 'well_done';

export type UserProfile = {
  id: number;
  email: string;
  nickname: string;
  createdAt: string;
  language: Language | null;
  preferredDoneness: Doneness | null;
  preferredMarts: string[] | null;
  onboardingCompleted: boolean;
};

export type Preferences = {
  language: Language;
  preferredDoneness: Doneness;
  /** 1개 이상 */
  preferredMarts: string[];
};

/** GET /users/me — 로그인 직후 설문 여부 판단, 프로필 */
export function fetchMyProfile() {
  return apiFetch<UserProfile>('/users/me');
}

/** PATCH /users/me/preferences — OB-04~06 에서 고른 값을 한 번에 저장. 응답은 onboardingCompleted: true */
export function savePreferences(prefs: Preferences) {
  return apiFetch<UserProfile>('/users/me/preferences', { method: 'PATCH', body: prefs });
}
