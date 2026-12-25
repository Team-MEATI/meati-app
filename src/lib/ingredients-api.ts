import { apiFetch } from './api';

// 서버 "집에 있는 재료" API (meati-server src/ingredient). 모두 로그인 필요

export type ServerIngredient = {
  id: number;
  /** 사용자마다 이름이 겹칠 수 없다. 50자까지 */
  name: string;
  category: string | null;
  quantity: string | null;
  storage: 'fridge' | 'freezer' | 'room' | null;
  createdAt: string;
};

export type NewIngredient = { name: string; category?: string };

/** GET /users/me/ingredients — 내 재료 목록 (최근에 넣은 것부터) */
export function fetchMyIngredients() {
  return apiFetch<ServerIngredient[]>('/users/me/ingredients');
}

/** POST /users/me/ingredients — 재료 추가. 이미 있는 이름은 건너뛰고, 추가 후의 전체 목록을 돌려준다 */
export function addMyIngredients(ingredients: NewIngredient[]) {
  return apiFetch<ServerIngredient[]>('/users/me/ingredients', { method: 'POST', body: { ingredients } });
}

/** DELETE /users/me/ingredients/:id — 204. 내 재료가 아니거나 없으면 404 */
export function deleteMyIngredient(id: number) {
  return apiFetch<null>(`/users/me/ingredients/${id}`, { method: 'DELETE' });
}
