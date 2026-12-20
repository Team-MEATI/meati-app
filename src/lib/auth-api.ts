import { apiFetch } from './api';
import { setToken } from './token-storage';

/** 로그인에 성공하면 accessToken 을 기기에 저장한다. */
export async function login(email: string, password: string) {
  const { accessToken } = await apiFetch<{ accessToken: string }>('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });
  await setToken(accessToken);
}

export function signup(nickname: string, email: string, password: string) {
  return apiFetch<{ id: number; email: string; nickname: string }>('/auth/signup', {
    method: 'POST',
    body: { nickname, email, password },
    auth: false,
  });
}

/** 내 정보 조회. 저장된 토큰으로 로그인 상태를 확인할 때 쓴다. */
export function fetchMe() {
  return apiFetch<{ sub: number; email: string }>('/auth/me');
}
