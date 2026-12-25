import { loadCuts } from './cut-catalog';
import type { ArtKey } from './fridge-store';
import { fetchRecipe, fetchRecipes, toDifficulty, type CookingTool, type Difficulty } from './recipes-api';

/**
 * 레시피 탭(RC-01/02) 목록 데이터.
 * GET /recipes 로 목록을 받고, 목록에 없는 재료·조리도구는 레시피마다 GET /recipes/:id 로 채운다.
 * 검색·필터는 기기 안에서 한다. (서버 검색은 한국어 제목만 찾고, 조리도구·재료 필터는 서버에 없다)
 */

export type RecipeCut = 'Ribeye' | 'Tenderloin' | 'Mince' | 'Lamb';

export type ToolKey = 'fryingPan' | 'castIron' | 'grillPan' | 'oven' | 'airFryer' | 'bbqGrill' | 'saucepan';

export type RecipeListItem = {
  id: number;
  title: string;
  /** 서버의 한국어 제목. 검색에 함께 쓴다 */
  serverTitle: string;
  /** 분 단위 */
  cookingTime: number;
  difficulty: Difficulty;
  /** 부위 카탈로그의 영문 이름 (lib/cut-catalog). 부위 목록을 못 받았으면 없다 */
  cutName?: string;
  /** 이 중 하나만 있어도 만들 수 있는 조리도구. 서버에 도구 정보가 없는 레시피는 비어 있다 */
  tools: ToolKey[];
  /** 서버의 한국어 재료 이름 */
  ingredients: string[];
  /** 없으면 회색 상자만 보인다 */
  image?: number | string;
};

/** 서버 제목은 한국어이고 사진은 아직 없어서, 시연용 레시피는 영어 제목·사진을 앱에서 붙인다 */
const RECIPE_DISPLAY: Record<number, { title: string; image: number }> = {
  2: { title: 'Sirloin Steak', image: require('../../assets/images/home/recipe-sirloin.webp') },
  3: { title: 'Aussie Meat Pie', image: require('../../assets/images/home/recipe-meat-pie.png') },
  4: { title: 'Beef Wellington', image: require('../../assets/images/home/recipe-wellington.webp') },
};

/** 화면에 보일 제목·사진. 서버에 사진이 생기면 서버 사진을 쓴다 */
export function recipeDisplay(recipe: { id: number; title: string; imageUrl: string | null }) {
  const known = RECIPE_DISPLAY[recipe.id];
  return { title: known?.title ?? recipe.title, image: recipe.imageUrl ?? known?.image };
}

/** 서버 조리도구 → 화면의 조리도구 그림 */
const TOOL_KEYS: Record<CookingTool, ToolKey[]> = {
  pan: ['fryingPan', 'castIron', 'grillPan'],
  oven: ['oven'],
  air_fryer: ['airFryer'],
};

/** 부위 칩 → 부위 카탈로그 이름. 양고기는 아직 서버에 없다 */
const CUT_NAMES: Record<RecipeCut, string | null> = {
  Ribeye: 'Scotch Fillet',
  Tenderloin: 'Eye Fillet',
  Mince: 'Beef Mince',
  Lamb: null,
};

/** 목록을 못 받으면 실패한다. 일부 레시피의 상세만 실패하면 그 레시피는 재료·도구 없이 보여준다 */
export async function loadRecipes(): Promise<RecipeListItem[]> {
  const [list, cuts] = await Promise.all([fetchRecipes(), loadCuts()]);
  const details = await Promise.allSettled(list.map((r) => fetchRecipe(r.id)));
  return list.map((r, i) => {
    const res = details[i];
    const detail = res.status === 'fulfilled' ? res.value : null;
    return {
      id: r.id,
      ...recipeDisplay(r),
      serverTitle: r.title,
      cookingTime: r.cookingTime,
      difficulty: toDifficulty(r.difficulty),
      cutName: cuts.find((c) => c.server?.id === r.meatCutId)?.nameEn,
      tools: (detail?.availableTools ?? []).flatMap((t) => TOOL_KEYS[t.tool] ?? []),
      ingredients: (detail?.ingredients ?? []).map((it) => it.name),
    };
  });
}

/** 재료 필터 줄에 항상 보이는 재료 (시안 순서) */
export const FILTER_INGREDIENTS: { name: string; art?: ArtKey }[] = [
  { name: 'Garlic', art: 'garlic' },
  { name: 'Butter', art: 'butter' },
  { name: 'Rosemary', art: 'rosemary' },
  { name: 'Onion', art: 'onion' },
  { name: 'Mushroom', art: 'mushroom' },
  { name: 'Lemon', art: 'lemon' },
  { name: 'Chilli', art: 'chilli' },
];

/** 재료 이름 비교용 키 */
export const nameKey = (name: string) => name.trim().toLowerCase();

/**
 * 앱 재료 이름(영어, lib/ingredient-catalog) → 서버 레시피의 한국어 재료 이름(띄어쓰기 뺀 것).
 * 서버 추천 API(GET /users/me/ingredients/recipes)는 이름을 글자 그대로 비교해서 영어로 저장한 냉장고 재료와 맞지 않는다.
 */
const KOREAN_NAMES: Record<string, RegExp> = {
  garlic: /마늘(?!가루)/,
  'garlic powder': /마늘가루/,
  margarine: /마가린/,
  sugar: /설탕/,
  butter: /버터/,
  cheddar: /체다/,
  rosemary: /로즈마리/,
  thyme: /타임/,
  parsley: /파슬리/,
  onion: /양파/,
  shallot: /샬롯/,
  mushroom: /버섯/,
  lemon: /레몬/,
  chilli: /고추(?!장|냉이)/,
  tomato: /토마토(?!케첩|소스|페이스트)/,
  potato: /감자/,
  broccoli: /브로콜리/,
  'bbq sauce': /(바비큐|BBQ)소스/i,
  'soy sauce': /간장/,
  'olive oil': /올리브(오일|유)/,
  'sea salt': /소금/,
  'black pepper': /후추/,
};

/** 레시피 재료(서버 이름)가 앱 재료와 같은 것인지. 표에 없는 직접 추가 재료는 이름이 들어 있는지로 본다 */
function isIngredient(serverName: string, key: string) {
  if (!key) return false;
  return KOREAN_NAMES[key]?.test(serverName.replace(/\s/g, '')) ?? nameKey(serverName).includes(key);
}

export type FridgeSort = 'high' | 'low';

export type RecipeFilter = {
  query: string;
  cut: RecipeCut | null;
  difficulty: Difficulty | null;
  tools: ToolKey[];
  /** nameKey 로 바꾼 재료 이름 */
  ingredients: string[];
};

/**
 * 조건에 맞는 레시피를 냉장고 재료와 많이(적게) 겹치는 순으로 돌려준다.
 * 서로 다른 필터끼리는 모두 만족(AND), 조리도구·재료는 고른 것 중 하나라도 맞으면(OR) 보여준다.
 */
export function findRecipes(recipes: RecipeListItem[], filter: RecipeFilter, fridgeNames: string[], sort: FridgeSort) {
  const q = nameKey(filter.query);
  // 검색어를 영어로 쳐도 한국어 재료를 찾도록 이름에 검색어가 들어간 앱 재료도 함께 본다
  const queryKeys = q ? [q, ...Object.keys(KOREAN_NAMES).filter((k) => k.includes(q))] : [];
  const fridgeKeys = fridgeNames.map(nameKey);
  const uses = (r: RecipeListItem, keys: string[]) => r.ingredients.some((n) => keys.some((k) => isIngredient(n, k)));
  const match = (r: RecipeListItem) =>
    r.ingredients.filter((n) => fridgeKeys.some((k) => isIngredient(n, k))).length / Math.max(r.ingredients.length, 1);

  return recipes
    .filter(
      (r) =>
        (!q || nameKey(r.title).includes(q) || nameKey(r.serverTitle).includes(q) || uses(r, queryKeys)) &&
        (!filter.cut || (!!r.cutName && r.cutName === CUT_NAMES[filter.cut])) &&
        (!filter.difficulty || r.difficulty === filter.difficulty) &&
        (!filter.tools.length || filter.tools.some((t) => r.tools.includes(t))) &&
        (!filter.ingredients.length || uses(r, filter.ingredients)),
    )
    .sort((a, b) => (sort === 'high' ? match(b) - match(a) : match(a) - match(b)));
}
