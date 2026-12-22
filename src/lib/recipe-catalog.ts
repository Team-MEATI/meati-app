import type { ArtKey } from './fridge-store';
import type { Difficulty } from './recipes-api';

/**
 * 레시피 탭(RC-01/02) 목록 데이터.
 * TODO: 서버에 레시피 목록 API(GET /recipes)가 아직 없어 시안의 예시를 기기 안에서 거른다.
 *       API 가 생기면 RECIPES 를 서버 값으로 바꾼다. (id 도 서버와 겹치지 않는 임시값)
 */

export type RecipeCut = 'Ribeye' | 'Tenderloin' | 'Mince' | 'Lamb' | 'Rump';

export type ToolKey = 'fryingPan' | 'castIron' | 'grillPan' | 'oven' | 'airFryer' | 'bbqGrill' | 'saucepan';

export type RecipeListItem = {
  id: number;
  title: string;
  /** 분 단위 */
  cookingTime: number;
  difficulty: Difficulty;
  cut: RecipeCut;
  /** 이 중 하나만 있어도 만들 수 있는 조리도구 */
  tools: ToolKey[];
  /** 재료 이름 (냉장고 재료 이름과 맞춰 본다) */
  ingredients: string[];
  image: number;
  /** 75×75 타일 안에서 접시 사진의 위치 (시안 값) */
  imageBox: { left: number; top: number; width: number; height: number };
};

export const RECIPES: RecipeListItem[] = [
  {
    id: 101,
    title: 'Teriyaki Rump Steak Bowl',
    cookingTime: 15,
    difficulty: 'Easy',
    cut: 'Rump',
    tools: ['fryingPan', 'grillPan'],
    ingredients: ['Garlic', 'Onion', 'Mushroom', 'Chilli', 'Broccoli', 'Soy sauce'],
    image: require('../../assets/images/recipe/dish-teriyaki-bowl.webp'),
    imageBox: { left: 2, top: -14, width: 70, height: 104 },
  },
  {
    id: 102,
    title: 'Classic Aussie Beef Pie',
    cookingTime: 45,
    difficulty: 'Medium',
    cut: 'Mince',
    tools: ['fryingPan', 'saucepan', 'oven'],
    ingredients: ['Onion', 'Mushroom', 'Potato', 'Butter', 'Thyme'],
    image: require('../../assets/images/recipe/dish-beef-pie.webp'),
    imageBox: { left: 5, top: -2, width: 64, height: 80 },
  },
  {
    id: 103,
    title: 'Garlic Butter Ribeye',
    cookingTime: 20,
    difficulty: 'Easy',
    cut: 'Ribeye',
    tools: ['fryingPan', 'castIron'],
    ingredients: ['Garlic', 'Butter', 'Lemon', 'Parsley'],
    image: require('../../assets/images/recipe/dish-garlic-ribeye.webp'),
    imageBox: { left: 6, top: -3, width: 63, height: 78 },
  },
  {
    id: 104,
    title: 'Herb Crusted Eye Fillet',
    cookingTime: 30,
    difficulty: 'Hard',
    cut: 'Tenderloin', // eye fillet = 안심의 호주식 이름
    tools: ['fryingPan', 'oven', 'airFryer'],
    ingredients: ['Rosemary', 'Lemon', 'Thyme'],
    image: require('../../assets/images/recipe/dish-eye-fillet.webp'),
    imageBox: { left: 2, top: -15, width: 70, height: 105 },
  },
  {
    id: 105,
    title: 'Scotch Fillet Steak',
    cookingTime: 25,
    difficulty: 'Easy',
    cut: 'Ribeye', // scotch fillet = 꽃등심(ribeye)의 호주식 이름
    tools: ['fryingPan', 'castIron', 'grillPan', 'bbqGrill'],
    ingredients: ['Mushroom', 'Sea Salt', 'Olive oil', 'Black pepper'],
    image: require('../../assets/images/recipe/dish-scotch-fillet.webp'),
    imageBox: { left: 0, top: 1, width: 73, height: 73 },
  },
];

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
  const inFridge = new Set(fridgeNames.map(nameKey));
  const match = (r: RecipeListItem) =>
    r.ingredients.filter((name) => inFridge.has(nameKey(name))).length / r.ingredients.length;

  return recipes
    .filter((r) => {
      const names = r.ingredients.map(nameKey);
      return (
        (!q || nameKey(r.title).includes(q) || names.some((n) => n.includes(q))) &&
        (!filter.cut || r.cut === filter.cut) &&
        (!filter.difficulty || r.difficulty === filter.difficulty) &&
        (!filter.tools.length || filter.tools.some((t) => r.tools.includes(t))) &&
        (!filter.ingredients.length || filter.ingredients.some((n) => names.includes(n)))
      );
    })
    .sort((a, b) => (sort === 'high' ? match(b) - match(a) : match(a) - match(b)));
}
