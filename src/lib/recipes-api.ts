import { apiFetch } from './api';

// API 명세서 "레시피 API"

/** 서버는 난이도를 한국어로 보낸다: 쉬움 / 보통 / 어려움 */
export type ServerDifficulty = '쉬움' | '보통' | '어려움';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

/** 서버 조리도구 */
export type CookingTool = 'pan' | 'oven' | 'air_fryer';

export type RecipeSummary = {
  id: number;
  title: string;
  imageUrl: string | null;
  /** 분 단위 */
  cookingTime: number;
  difficulty: ServerDifficulty;
  meatCutId: number;
};

export type RecipeDetail = RecipeSummary & {
  tip: string | null;
  ingredients: { name: string; amount: string }[];
  /** 토큰을 보냈을 때만 내 저장 여부가 들어온다. 없으면 false */
  bookmarked: boolean;
  /** 고를 수 있는 조리도구와 도구별 조리 시간(분). 도구 선택이 없는 레시피는 빈 배열 */
  availableTools: { tool: CookingTool; cookingTime: number }[];
};

export type RecipeStep = {
  id: number;
  /** 고른 도구에 맞춰 1부터 다시 매긴 순서 */
  stepOrder: number;
  description: string;
  imageUrl: string | null;
  /** null 이면 모든 도구 공통 단계 */
  tool: CookingTool | null;
  recipeId: number;
};

const DIFFICULTY_EN: Record<ServerDifficulty, Difficulty> = { 쉬움: 'Easy', 보통: 'Medium', 어려움: 'Hard' };

/** 서버 난이도(한국어)를 앱 표기(영어)로 바꾼다. 모르는 값이면 Medium */
export function toDifficulty(value: string): Difficulty {
  return DIFFICULTY_EN[value as ServerDifficulty] ?? 'Medium';
}

/** GET /recipes — 전체 레시피 목록 (최근에 등록한 것부터). 재료·조리도구는 상세에만 있다 */
export function fetchRecipes() {
  return apiFetch<RecipeSummary[]>('/recipes', { auth: false });
}

/** GET /recipes/:id/steps — 조리 순서. 도구를 안 고르면 첫 번째 도구 기준, 지원하지 않는 도구면 400 */
export function fetchRecipeSteps(id: number, tool?: CookingTool) {
  return apiFetch<RecipeStep[]>(`/recipes/${id}/steps${tool ? `?tool=${tool}` : ''}`, { auth: false });
}

/** GET /recipes/:id — 레시피 상세. 로그인 선택(토큰이 있으면 bookmarked 반영) */
export function fetchRecipe(id: number) {
  return apiFetch<RecipeDetail>(`/recipes/${id}`);
}
