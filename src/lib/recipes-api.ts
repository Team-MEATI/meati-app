import { apiFetch } from './api';

// API 명세서 "레시피 API"

/** 서버는 난이도를 한국어로 보낸다: 쉬움 / 보통 / 어려움 */
export type ServerDifficulty = '쉬움' | '보통' | '어려움';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type RecipeDetail = {
  id: number;
  title: string;
  imageUrl: string | null;
  /** 분 단위 */
  cookingTime: number;
  difficulty: ServerDifficulty;
  tip: string | null;
  ingredients: { name: string; amount: string }[];
  meatCutId: number;
  /** 토큰을 보냈을 때만 내 저장 여부가 들어온다. 없으면 false */
  bookmarked: boolean;
};

const DIFFICULTY_EN: Record<ServerDifficulty, Difficulty> = { 쉬움: 'Easy', 보통: 'Medium', 어려움: 'Hard' };

/** 서버 난이도(한국어)를 앱 표기(영어)로 바꾼다. 모르는 값이면 Medium */
export function toDifficulty(value: string): Difficulty {
  return DIFFICULTY_EN[value as ServerDifficulty] ?? 'Medium';
}

/** GET /recipes/:id — 레시피 상세. 로그인 선택(토큰이 있으면 bookmarked 반영) */
export function fetchRecipe(id: number) {
  return apiFetch<RecipeDetail>(`/recipes/${id}`);
}
