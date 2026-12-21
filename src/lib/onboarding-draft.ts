import type { Doneness, Language, Preferences } from './users-api';

/**
 * 취향 설문(OB-04~06) 임시 저장소.
 * 세 화면에서 고른 값을 메모리에 모아 두었다가, 마지막 OB-06 "Start MEATI!" 에서 한 번에 PATCH 한다.
 * (서버에 화면마다 보내지 않는다 — API 명세서 PATCH /users/me/preferences)
 */
type Draft = {
  language: Language | null;
  preferredDoneness: Doneness | null;
  preferredMarts: string[];
};

let draft: Draft = { language: null, preferredDoneness: null, preferredMarts: [] };

export function getOnboardingDraft(): Readonly<Draft> {
  return draft;
}

export function updateOnboardingDraft(patch: Partial<Draft>) {
  draft = { ...draft, ...patch };
}

export function resetOnboardingDraft() {
  draft = { language: null, preferredDoneness: null, preferredMarts: [] };
}

/** 세 값이 모두 채워졌으면 PATCH 본문을, 아니면 null 을 돌려준다 */
export function toPreferences(d: Draft = draft): Preferences | null {
  if (!d.language || !d.preferredDoneness || d.preferredMarts.length === 0) return null;
  return { language: d.language, preferredDoneness: d.preferredDoneness, preferredMarts: d.preferredMarts };
}
