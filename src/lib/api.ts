import { router } from 'expo-router';

import { clearToken, getToken } from './token-storage';

// base URL 은 환경변수로 분리한다. 실기기에서는 PC 의 IP 를 넣는다. (예: http://192.168.0.10:3000)
// 설정 방법은 .env.example 참고.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
  }
}

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** false 면 토큰을 붙이지 않는다. (로그인·회원가입 등) 기본 true */
  auth?: boolean;
};

export async function apiFetch<T>(path: string, { method = 'GET', body, auth = true }: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  // 저장된 토큰이 있으면 Authorization 헤더를 자동으로 붙인다.
  const token = auth ? await getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Network error. Please check your connection.');
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // 토큰을 보낸 요청이 401 이면 만료·무효 토큰이므로 지우고 로그인 화면으로 보낸다.
    // (토큰 없이 보낸 로그인 요청의 401 은 "비밀번호 틀림"이라 그대로 호출부에 넘긴다.)
    if (res.status === 401 && token) {
      await clearToken();
      router.replace('/login');
    }
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
    throw new ApiError(message ?? 'Something went wrong.', res.status);
  }
  return data as T;
}
