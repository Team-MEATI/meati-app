import type { ArtKey, FridgeCategory } from './fridge-store';

/**
 * 재료 검색(FR-04)에 쓰는 카탈로그.
 * 나중에 마트 API 와 연결할 자리 — 지금은 목업 데이터를 기기 안에서 거른다.
 * API 가 생기면 searchIngredients 만 서버 호출로 바꾸면 된다.
 */
export type CatalogIngredient = { id: string; name: string; category: FridgeCategory; art?: ArtKey };

const CATALOG: CatalogIngredient[] = [
  { id: 'garlic', name: 'Garlic', category: 'Veggies', art: 'garlic' },
  { id: 'garlic-powder', name: 'Garlic powder', category: 'Spices', art: 'garlic' },
  { id: 'garlic-aioli', name: 'Garlic aioli', category: 'Sauces', art: 'bbqSauce' },
  { id: 'margarine', name: 'Margarine', category: 'Dairy', art: 'butter' },
  { id: 'sugar', name: 'Sugar', category: 'Pantry', art: 'seaSalt' },
  { id: 'butter', name: 'Butter', category: 'Dairy', art: 'butter' },
  { id: 'cheddar', name: 'Cheddar', category: 'Dairy', art: 'butter' },
  { id: 'rosemary', name: 'Rosemary', category: 'Herbs', art: 'rosemary' },
  { id: 'thyme', name: 'Thyme', category: 'Herbs', art: 'rosemary' },
  { id: 'parsley', name: 'Parsley', category: 'Herbs', art: 'rosemary' },
  { id: 'onion', name: 'Onion', category: 'Veggies', art: 'onion' },
  { id: 'shallot', name: 'Shallot', category: 'Veggies', art: 'onion' },
  { id: 'mushroom', name: 'Mushroom', category: 'Veggies', art: 'mushroom' },
  { id: 'lemon', name: 'Lemon', category: 'Veggies', art: 'lemon' },
  { id: 'chilli', name: 'Chilli', category: 'Veggies', art: 'chilli' },
  { id: 'tomato', name: 'Tomato', category: 'Veggies', art: 'tomato' },
  { id: 'potato', name: 'Potato', category: 'Veggies', art: 'potato' },
  { id: 'broccoli', name: 'Broccoli', category: 'Veggies', art: 'broccoli' },
  { id: 'bbq-sauce', name: 'BBQ Sauce', category: 'Sauces', art: 'bbqSauce' },
  { id: 'soy-sauce', name: 'Soy sauce', category: 'Sauces', art: 'bbqSauce' },
  { id: 'olive-oil', name: 'Olive oil', category: 'Oils', art: 'bbqSauce' },
  { id: 'sea-salt', name: 'Sea Salt', category: 'Spices', art: 'seaSalt' },
  { id: 'black-pepper', name: 'Black pepper', category: 'Spices', art: 'seaSalt' },
];

/** 이름이 같은 카탈로그 재료 (대소문자 무시). 서버는 이름만 저장하므로 그림·id 를 이걸로 찾는다 */
export function findCatalogByName(name: string) {
  const key = name.trim().toLowerCase();
  return CATALOG.find((it) => it.name.toLowerCase() === key);
}

/** 이름에 검색어가 들어간 재료. 검색어로 시작하는 것을 먼저 보여준다 */
export async function searchIngredients(query: string): Promise<CatalogIngredient[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits = CATALOG.filter((it) => it.name.toLowerCase().includes(q));
  const starts = (it: CatalogIngredient) => (it.name.toLowerCase().startsWith(q) ? 0 : 1);
  return hits.sort((a, b) => starts(a) - starts(b));
}
