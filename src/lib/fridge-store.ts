import { useSyncExternalStore } from 'react';

import { ApiError } from './api';
import { getItem, removeItem, setItem } from './app-storage';
import { findCatalogByName } from './ingredient-catalog';
import { addMyIngredients, deleteMyIngredient, fetchMyIngredients, type ServerIngredient } from './ingredients-api';
import { getToken, onTokenChange } from './token-storage';

/**
 * 내 냉장고(FR-01~07) 상태.
 * - items: 내 냉장고에 이미 넣은 재료 (= My Fridge 그리드에 보이는 것)
 * - selected: 그중 레시피를 찾으려고 고른 재료 id. 저장하지 않아 앱을 다시 켜면 비어 있다
 * 로그인했으면 items 는 서버(/users/me/ingredients)에, 비회원이면 기기에만 저장한다.
 * - 넣고 빼기는 화면에 먼저 반영하고 서버에는 순서대로 하나씩 보낸다. 실패하면 되돌리고 error 를 채운다.
 * - 서버에는 그림 칸이 없어, 직접 추가할 때 고른 그림은 이 기기에만 남는다. (다른 기기에서는 첫 글자로 보인다)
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
  /** 카탈로그(마트) 재료는 카탈로그 id, 직접 추가한 재료는 custom-… (itemIdFor 참고). 서버 id 와는 다르다 */
  id: string;
  name: string;
  category: FridgeCategory;
  art?: ArtKey;
  custom?: boolean;
};

type State = {
  /** 첫 불러오기가 끝났는지 (실패해도 true) */
  loaded: boolean;
  items: FridgeItem[];
  selected: string[];
  /** 마지막 불러오기·저장이 실패했을 때 보여줄 문구 */
  error: string | null;
};

const ITEMS_KEY = 'meati.fridge.items';
/** 직접 추가한 재료의 그림 { 이름(소문자): ArtKey } */
const ART_KEY = 'meati.fridge.art';
/** 예전에 선택 상태를 저장하던 키. 남아 있으면 지운다 */
const LEGACY_SELECTED_KEY = 'meati.fridge.selected';

/** 처음 들어온 비회원용 데모 재료 (시안 FR-01 목록). 로그인하면 서버 값만 보여준다 */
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

const LOAD_ERROR = "Couldn't load your fridge.";
const SAVE_ERROR = "Couldn't update your fridge. Please try again.";

const EMPTY: State = { loaded: false, items: [], selected: [], error: null };
let state: State = EMPTY;
const listeners = new Set<() => void>();

function emit(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

const nameKey = (name: string) => name.trim().toLowerCase();

/** 재료 id. 이름이 같으면 항상 같아서 서버에서 다시 불러와도 선택이 풀리지 않는다 */
export function itemIdFor(name: string) {
  return findCatalogByName(name)?.id ?? `custom-${nameKey(name)}`;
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

/* ---------------------------------------------------------------------------------------------- */
/* 불러오기                                                                                         */
/* ---------------------------------------------------------------------------------------------- */

/** 로그인 상태가 바뀔 때마다 1씩 는다. 이전 사용자의 늦은 응답을 버리는 데 쓴다 */
let session = 0;
/** 아직 모르면 null */
let mode: 'server' | 'local' | null = null;
let loading: Promise<void> | null = null;
/** 서버에 보내는 중이거나 기다리는 변경 수 */
let pending = 0;
/** 변경할 때마다 1씩 는다. 불러오는 사이에 변경이 있었으면 그 응답은 옛 값이라 쓰지 않는다 */
let revision = 0;
/** 서버와 어긋났을 수 있어, 남은 변경을 다 보낸 뒤 다시 불러와야 하는지 */
let stale = false;
let serverIds = new Map<string, number>();
let customArt: Record<string, ArtKey> = {};

const CATEGORIES: FridgeCategory[] = ['Veggies', 'Sauces', 'Herbs', 'Dairy', 'Oils', 'Spices', 'Pantry', 'Other'];

function fromServer(it: ServerIngredient): FridgeItem {
  const known = findCatalogByName(it.name);
  return {
    id: itemIdFor(it.name),
    name: it.name,
    category: CATEGORIES.find((c) => c === it.category) ?? known?.category ?? 'Other',
    art: customArt[nameKey(it.name)] ?? known?.art,
    custom: !known,
  };
}

const toServerIds = (list: ServerIngredient[]) => new Map(list.map((it) => [nameKey(it.name), it.id]));

async function loadNow(mine: number) {
  const token = await getToken();
  if (mine !== session) return;

  if (!token) {
    removeItem(LEGACY_SELECTED_KEY);
    const items = await readJson<FridgeItem[]>(ITEMS_KEY);
    if (mine !== session) return;
    mode = 'local';
    emit({ loaded: true, items: items ?? DEMO_ITEMS });
    return;
  }

  mode = 'server';
  const startedAt = revision;
  try {
    // 목록을 못 받아도 저장해 둔 그림은 잃지 않도록 먼저 읽는다
    customArt = { ...(await readJson<Record<string, ArtKey>>(ART_KEY)), ...customArt };
    const list = await fetchMyIngredients();
    if (mine !== session) return;
    if (revision !== startedAt || pending > 0) {
      stale = true;
      return;
    }
    stale = false;
    serverIds = toServerIds(list);
    // 서버는 최근 것부터 준다. 화면은 넣은 순서대로
    const items = [...list].sort((a, b) => a.id - b.id).map(fromServer);
    const ids = new Set(items.map((it) => it.id));
    emit({
      loaded: true,
      items,
      selected: state.selected.filter((id) => ids.has(id)),
      // 저장 실패 문구는 이어지는 다시 불러오기로 지우지 않는다
      error: state.error === LOAD_ERROR ? null : state.error,
    });
  } catch {
    if (mine !== session) return;
    emit({ loaded: true, error: state.error ?? LOAD_ERROR });
  }
}

function load() {
  if (!loading) {
    const run = loadNow(session).finally(() => {
      if (loading === run) loading = null;
      settle();
    });
    loading = run;
  }
  return loading;
}

/** 보낼 변경이 남지 않았고 서버와 어긋났을 수 있으면 다시 불러온다 */
function settle() {
  if (stale && pending === 0 && !loading) {
    stale = false;
    load();
  }
}

// 로그인·로그아웃하면 이전 사용자의 재료를 바로 비우고 새로 불러온다
onTokenChange(() => {
  session += 1;
  mode = null;
  loading = null;
  stale = false;
  serverIds = new Map();
  emit(EMPTY);
  if (listeners.size > 0) load();
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!state.loaded) load();
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => state;

export function useFridge() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/* ---------------------------------------------------------------------------------------------- */
/* 바꾸기                                                                                           */
/* ---------------------------------------------------------------------------------------------- */

function saveLocal(items: FridgeItem[]) {
  emit({ items });
  setItem(ITEMS_KEY, JSON.stringify(items));
}

/** 선택은 화면 사이에서만 유지하고 기기에는 남기지 않는다 */
function saveSelected(selected: string[]) {
  emit({ selected });
}

let queue: Promise<unknown> = Promise.resolve();

/** 앞선 변경이 끝난 뒤에 보낸다 (넣자마자 빼도 순서가 바뀌지 않게). 그사이 사용자가 바뀌었으면 보내지 않는다 */
function enqueue(send: () => Promise<void>): Promise<void> {
  const mine = session;
  pending += 1;
  revision += 1;
  const run = queue.then(() => (mine === session ? send() : undefined));
  queue = run
    .catch(() => {
      if (mine === session) stale = true;
    })
    .finally(() => {
      pending -= 1;
      // 호출한 쪽이 되돌리기를 마친 다음에 다시 불러온다
      setTimeout(settle, 0);
    });
  return run;
}

function rememberArt(item: FridgeItem) {
  if (!item.custom || !item.art) return;
  customArt = { ...customArt, [nameKey(item.name)]: item.art };
  setItem(ART_KEY, JSON.stringify(customArt));
}

async function removeItems(ids: string[]) {
  if (!mode) await load();
  const gone = state.items.filter((it) => ids.includes(it.id));
  if (gone.length === 0) return;
  const rest = state.items.filter((it) => !ids.includes(it.id));
  saveSelected(state.selected.filter((id) => !ids.includes(id)));
  if (mode === 'local') {
    saveLocal(rest);
    return;
  }

  const mine = session;
  emit({ items: rest, error: null });
  let failed: FridgeItem[] = [];
  try {
    await enqueue(async () => {
      const results = await Promise.all(
        gone.map(async (it) => {
          const key = nameKey(it.name);
          const serverId = serverIds.get(key);
          if (serverId === undefined) return true; // 추가에 실패해 서버에 없는 재료
          try {
            await deleteMyIngredient(serverId);
          } catch (e) {
            // 다른 기기에서 이미 지웠으면 지워진 것으로 본다
            if (!(e instanceof ApiError && e.status === 404)) return false;
          }
          serverIds.delete(key);
          return true;
        }),
      );
      failed = gone.filter((_, i) => !results[i]);
      if (failed.length > 0) throw new Error(SAVE_ERROR);
    });
  } catch {
    if (mine !== session) return;
    const back = failed.filter((it) => !fridge.has(it.id));
    emit({ items: [...state.items, ...back], error: SAVE_ERROR });
  }
}

export const fridge = {
  has(id: string) {
    return state.items.some((it) => it.id === id);
  },
  hasName(name: string) {
    return state.items.some((it) => nameKey(it.name) === nameKey(name));
  },
  /** 서버 값으로 다시 맞춘다. 비회원이면 기기 값이 그대로라 아무것도 하지 않는다 */
  refresh() {
    if (mode === 'local') return Promise.resolve();
    if (state.error) emit({ error: null });
    return load();
  },
  /** 냉장고에 넣는다. 같은 id·이름이 이미 있거나 저장에 실패하면 false */
  async add(item: FridgeItem): Promise<boolean> {
    if (!mode) await load();
    if (fridge.has(item.id) || fridge.hasName(item.name)) return false;
    if (mode === 'local') {
      saveLocal([...state.items, item]);
      return true;
    }

    const mine = session;
    emit({ items: [...state.items, item], error: null });
    try {
      await enqueue(async () => {
        const list = await addMyIngredients([{ name: item.name, category: item.category }]);
        if (mine === session) serverIds = toServerIds(list);
      });
      if (mine !== session) return false;
      rememberArt(item);
      return true;
    } catch {
      if (mine !== session) return false;
      emit({
        items: state.items.filter((it) => it.id !== item.id),
        selected: state.selected.filter((id) => id !== item.id),
        error: SAVE_ERROR,
      });
      return false;
    }
  },
  remove(id: string) {
    return removeItems([id]);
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
    return removeItems(state.selected);
  },
};
