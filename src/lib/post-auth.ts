import { router, type Href } from 'expo-router';

import { ApiError } from './api';
import { DEMO_MODE } from './demo';
import { resetOnboardingDraft } from './onboarding-draft';
import { fetchMyProfile } from './users-api';

/** 설문이 끝난 사용자가 가는 "원래 화면" */
export const HOME_ROUTE: Href = '/home';
/** 취향 설문을 마치면 나오는 환영 화면 (AU-09). 버튼을 누르면 홈으로 간다 */
export const WELCOME_ROUTE: Href = '/welcome';
/** 취향 설문 첫 화면 (OB-04 언어 선택) */
export const SETUP_ROUTE: Href = '/setup/language';

/**
 * 로그인·회원가입 성공 후(또는 토큰이 있는 상태로 앱을 켰을 때) 어디로 갈지 정한다. (이슈 #24)
 *
 * GET /users/me 의 onboardingCompleted
 *   - false → OB-04 언어 선택 (취향 설문 시작)
 *   - true  → 원래 화면(홈)
 *
 * 실패했을 때
 *   - 401: api.ts 가 이미 토큰을 지우고 로그인 화면으로 보냈으므로 null (이동하지 않음)
 *   - 그 외(네트워크·서버 오류): 앱을 막지 않고 홈으로 보낸다. 설문은 다음 로그인 때 다시 확인된다.
 *
 * 시연 모드(DEMO_MODE)에서는 항상 OB-04 로 보낸다. (lib/demo.ts 참고)
 */
export async function resolvePostAuthRoute(): Promise<Href | null> {
  if (DEMO_MODE) {
    // 실제 API 도 불러서 연동이 되는지 콘솔로 확인만 하고, 결과와 상관없이 설문으로 보낸다
    fetchMyProfile()
      .then((me) => console.log('[demo] GET /users/me onboardingCompleted =', me.onboardingCompleted))
      .catch((e) => console.log('[demo] GET /users/me 실패:', (e as Error).message));
    return SETUP_ROUTE;
  }

  try {
    const me = await fetchMyProfile();
    return me.onboardingCompleted ? HOME_ROUTE : SETUP_ROUTE;
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return null;
    return HOME_ROUTE;
  }
}

/**
 * 지나온 화면을 모두 닫고 이동한다. 로그인·가입·설문이 끝난 뒤 뒤로 가기로 그 화면들에 돌아가지 않게 한다.
 * (replace 만 쓰면 지금 화면만 바뀌고 그 아래 쌓인 화면은 남는다)
 */
export function resetTo(href: Href) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}

/** resolvePostAuthRoute 결과로 화면을 바꾼다. */
export async function routeAfterAuth() {
  const next = await resolvePostAuthRoute();
  if (!next) return;
  if (next === SETUP_ROUTE) resetOnboardingDraft();
  resetTo(next);
}
