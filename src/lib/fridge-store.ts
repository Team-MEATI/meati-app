import { useSyncExternalStore } from 'react';

import { getItem, removeItem, setItem } from './app-storage';

/**
 * 내 냉장고(FR-01~07) 상태.
 * - items: 내 냉장고에 이미 넣은 재료 (= My Fridge 그리드에 보이는 것)
 * - selected: 그중 레시피를 찾으려고 고른 재료 id. 저장하지 않아 앱을 다시 켜면 비어 있다
 * 서버에 재료 API 가 아직 없어(API 명세서 "아직 없는 API") items 는 기기에만 저장한다.
 * 화면 여러 곳(My Fridge·검색)이 같은 값을 보도록 작은 전역 스토어로 둔다.
 */

export type FridgeCategory = 'Veggies' | 'Sauces' | 'Herbs' | 'Dairy' | 'Oils' | 'Spices' | 'Pantry' | 'Other';

/** 재료 그림 (assets/images/fridge/ing-*.svg) */
export type ArtKey =
  | 'garlic'
  | 'butter'
  | 'rosemary'
  | 'onion'
  | 'mushroom'
  | 'lemon'
  | 'chilli'
  | 'tomato'
  | 'potato'
  | 'bbqSauce'
  | 'broccoli'
  | 'seaSalt';

export type FridgeItem = {
  /** 카탈로그(마트) 재료는 카탈로그 id, 직접 추가한 재료는 custom-… */
  id: string;
  name: string;
  category: FridgeCategory;
  art?: ArtKey;
  custom?: boolean;
};

type State = { loaded: boolean; items: FridgeItem[]; selected: string[] };

const ITEMS_KEY = 'meati.fridge.items';
/** 예전에 선택 상태를 저장하던 키. 남아 있으면 지운다 */
const LEGACY_SELECTED_KEY = 'meati.fridge.selected';

/** 처음 들어온 사용자용 데모 재료 (시안 FR-01 목록). 재료 API 가 생기면 서버 값으로 바꾼다 */
const DEMO_ITEMS: FridgeItem[] = [
  { id: 'garlic', name: 'Garlic', category: 'Veggies', art: 'garlic' },
  { id: 'butter', name: 'Butter', category: 'Dairy', art: 'butter' },
  { id: 'rosemary', name: 'Rosemary', category: 'Herbs', art: 'rosemary' },
  { id: 'onion', name: 'Onion', category: 'Veggies', art: 'onion' },
  { id: 'mushroom', name: 'Mushroom', category: 'Veggies', art: 'mushroom' },
  { id: 'lemon', name: 'Lemon', category: 'Veggies', art: 'lemon' },
  { id: 'chilli', name: 'Chilli', category: 'Veggies', art: 'chilli' },
  { id: 'tomato', name: 'Tomato', category: 'Veggies', art: 'tomato' },
  { id: 'potato', name: 'Potato', category: 'Veggies', art: 'potato' },
  { id: 'bbq-sauce', name: 'BBQ Sauce', category: 'Sauces', art: 'bbqSauce' },
  { id: 'broccoli', name: 'Broccoli', category: 'Veggies', art: 'broccoli' },
  { id: 'sea-salt', name: 'Sea Salt', category: 'Spices', art: 'seaSalt' },
];

let state: State = { loaded: false, items: [], selected: [] };
const listeners = new Set<() => void>();
let loading: Promise<void> | null = null;

function emit(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    // 저장값이 깨졌으면 처음 상태로 시작한다
    return null;
  }
}

function load() {
  if (!loading) {
    removeItem(LEGACY_SELECTED_KEY);
    loading = readJson<FridgeItem[]>(ITEMS_KEY).then((items) => {
      emit({ loaded: true, items: items ?? DEMO_ITEMS });
    });
  }
  return loading;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  load();
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => state;

export function useFridge() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

function saveItems(items: FridgeItem[]) {
  emit({ items });
  setItem(ITEMS_KEY, JSON.stringify(items));
}

/** 선택은 화면 사이에서만 유지하고 기기에는 남기지 않는다 */
function saveSelected(selected: string[]) {
  emit({ selected });
}

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const fridge = {
  has(id: string) {
    return state.items.some((it) => it.id === id);
  },
  hasName(name: string) {
    return state.items.some((it) => sameName(it.name, name));
  },
  /** 냉장고에 넣는다. 같은 id·이름이 이미 있으면 아무것도 하지 않는다 */
  add(item: FridgeItem) {
    if (fridge.has(item.id) || fridge.hasName(item.name)) return false;
    saveItems([...state.items, item]);
    return true;
  },
  remove(id: string) {
    saveItems(state.items.filter((it) => it.id !== id));
    if (state.selected.includes(id)) saveSelected(state.selected.filter((s) => s !== id));
  },
  toggleSelected(id: string) {
    saveSelected(state.selected.includes(id) ? state.selected.filter((s) => s !== id) : [...state.selected, id]);
  },
  /** 선택만 모두 푼다 (냉장고 재료는 그대로) */
  clearSelected() {
    saveSelected([]);
  },
  /** 고른 재료를 냉장고에서 모두 지운다 (FR-03 Clear All) */
  removeSelected() {
    const gone = new Set(state.selected);
    saveItems(state.items.filter((it) => !gone.has(it.id)));
    saveSelected([]);
  },
};

/** 직접 추가한 재료 id. 카탈로그 id 와 겹치지 않도록 custom- 을 붙인다 */
export function makeCustomId(name: string) {
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9가-힣]+/g, '-').replace(/^-|-$/g, '');
  return `custom-${slug || 'item'}-${Date.now().toString(36)}`;
}
