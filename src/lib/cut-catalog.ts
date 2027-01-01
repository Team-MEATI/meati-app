import { apiFetch } from './api';
import { getItem, setItem } from './app-storage';
import type { MeatCut } from './scan';

/**
 * 부위 바꾸기(MT-02 Edit Cut Sheet)·부위 직접 검색(MT-02 Cut Search)에서 쓰는 부위 목록.
 *
 * 서버 MeatCut 에는 아직 부위가 몇 개뿐이고 소 부위 지도 위치·부드러움·마블링·가격대 값이 없어서,
 * 시안에 나오는 부위를 앱에 두고 GET /meat-cuts 결과를 합쳐 쓴다.
 *  - 이름(별칭 포함)이 같으면 하나로 합치고 서버 id·설명을 쓴다
 *  - 서버에만 있는 부위도 검색에 나온다
 *  - 네트워크가 안 되면 앱에 있는 목록만으로 동작한다
 */

/** 소 부위 지도에서 고를 수 있는 구역 */
export type Primal = 'Chuck' | 'Rib' | 'Loin' | 'Rump' | 'Round';

export type CutStats = {
  /** 1~5 */
  tenderness: number;
  marbling: number;
  price: number;
};

export type CutOption = {
  key: string;
  nameEn: string;
  nameKr: string;
  /** 목록에서 이름 아래 한 줄 */
  note: string;
  /** 지도에 없는 부위(양지·치마살 등)는 null */
  primal: Primal | null;
  bestFor: string[];
  stats: CutStats | null;
  /** 같은 부위의 다른 이름 (소문자) */
  aliases: string[];
  /** 서버에서 찾은 부위. 없으면 앱에만 있는 부위 */
  server?: MeatCut;
};

const cut = (
  nameEn: string,
  nameKr: string,
  primal: Primal | null,
  note: string,
  bestFor: string[],
  [tenderness, marbling, price]: [number, number, number],
  aliases: string[] = [],
): CutOption => ({
  key: nameEn.toLowerCase(),
  nameEn,
  nameKr,
  primal,
  note,
  bestFor,
  stats: { tenderness, marbling, price },
  aliases,
});

// TODO: 부드러움·마블링·가격대는 앱에서 정한 대략값이다. 서버 부위 데이터(#8)에 생기면 서버 값으로 바꾼다.
export const CUT_CATALOG: CutOption[] = [
  cut('Scotch Fillet', '꽃등심', 'Rib', 'Grill · Pan', ['Grill', 'Pan', 'BBQ'], [4, 5, 3], ['ribeye', 'rib eye', '립아이']),
  cut('Eye Fillet', '안심', 'Loin', 'Pan · Roast', ['Pan', 'Roast'], [5, 2, 5], ['tenderloin']),
  cut('Porterhouse', '채끝', 'Loin', 'Grill · BBQ', ['Grill', 'BBQ'], [4, 3, 4], ['sirloin', 'striploin', '서로인']),
  cut('T-Bone', '티본', 'Loin', 'Grill · BBQ', ['Grill', 'BBQ'], [4, 3, 4], ['t bone', 'tbone']),
  cut('Rump', '우둔/설도', 'Rump', 'BBQ · Stir-fry', ['BBQ', 'Stir-fry'], [3, 2, 2]),
  cut('Rump Steak', '우둔/설도', 'Rump', 'Thick cut · Grill', ['Grill', 'Pan'], [3, 2, 2]),
  cut('Rump Cap', '피카냐', 'Rump', 'Picanha · BBQ', ['BBQ', 'Grill'], [4, 3, 3], ['picanha']),
  cut('Oyster Blade', '부채살', 'Chuck', 'Pan · Stir-fry', ['Pan', 'Stir-fry'], [4, 3, 2], ['flat iron']),
  cut('Topside', '우둔', 'Round', 'Roast · Stir-fry', ['Roast', 'Stir-fry'], [2, 1, 2]),
  cut('Silverside', '설도', 'Round', 'Roast · Slow cook', ['Roast', 'Slow cook'], [2, 1, 1]),
  cut('Brisket', '양지', null, 'Slow cook · BBQ', ['Slow cook', 'BBQ'], [2, 4, 2]),
  cut('Flank', '치마살', null, 'Grill · Stir-fry', ['Grill', 'Stir-fry'], [2, 2, 2]),
  cut('Beef Mince', '다진 소고기', null, 'Burger · Bolognese', ['Burger', 'Bolognese'], [3, 3, 1], ['ground beef']),
];

const pick = (names: string[]) => names.map((n) => CUT_CATALOG.find((c) => c.nameEn === n)!);

/** 바텀시트 칩 (시안 순서) */
export const SHEET_CUTS = pick([
  'Scotch Fillet',
  'Porterhouse',
  'Eye Fillet',
  'T-Bone',
  'Oyster Blade',
  'Brisket',
  'Flank',
  'Beef Mince',
]);

/** 검색 전 화면의 인기 부위 (시안 순서) */
export const POPULAR_CUTS = pick(['Scotch Fillet', 'Eye Fillet', 'Porterhouse', 'Rump', 'Oyster Blade']);

/** 지도에서 구역을 누르면 고르는 대표 부위 */
export const PRIMAL_CUT: Record<Primal, CutOption> = {
  Chuck: pick(['Oyster Blade'])[0],
  Rib: pick(['Scotch Fillet'])[0],
  Loin: pick(['Porterhouse'])[0],
  Rump: pick(['Rump'])[0],
  Round: pick(['Topside'])[0],
};

const sameName = (option: CutOption, name: string) => {
  const n = name.trim().toLowerCase();
  return option.key === n || option.aliases.includes(n);
};

/** 스캔 결과의 부위를 목록에서 찾는다 */
export function findCut(meatCut: MeatCut): CutOption | undefined {
  return CUT_CATALOG.find((c) => sameName(c, meatCut.nameEn));
}

/* ----------------------------------------------------------------------------------------------- */
/* 서버 목록                                                                                         */
/* ----------------------------------------------------------------------------------------------- */

let serverCuts: Promise<MeatCut[]> | null = null;

/** 부위 목록은 거의 바뀌지 않아 한 번만 받는다. 실패하면 다음에 다시 시도한다 */
function loadServerCuts(): Promise<MeatCut[]> {
  serverCuts ??= apiFetch<MeatCut[]>('/meat-cuts', { auth: false }).catch(() => {
    serverCuts = null;
    return [];
  });
  return serverCuts;
}

/** 앱 목록 + 서버 목록 */
export async function loadCuts(): Promise<CutOption[]> {
  const server = await loadServerCuts();
  const known = CUT_CATALOG.map((c) => ({ ...c, server: server.find((s) => sameName(c, s.nameEn)) }));
  const extra = server
    .filter((s) => !findCut(s))
    .map<CutOption>((s) => ({
      key: `server-${s.id}`,
      nameEn: s.nameEn,
      nameKr: s.nameKr,
      note: s.cookingUse ?? '',
      primal: null,
      bestFor: [],
      stats: null,
      aliases: [],
      server: s,
    }));
  return [...known, ...extra];
}

/** 영문·한글 이름과 별칭에서 찾는다. 이름이 검색어로 시작하는 부위가 먼저 나온다 */
export function filterCuts(options: CutOption[], query: string): CutOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits = options.filter((c) => [c.nameEn.toLowerCase(), c.nameKr, ...c.aliases].some((n) => n.includes(q)));
  const starts = (c: CutOption) => c.nameEn.toLowerCase().startsWith(q);
  return [...hits.filter(starts), ...hits.filter((c) => !starts(c))];
}

/** 스캔 결과에 넣을 값. 서버에 없는 부위는 id 가 0 이다 (lib/scan 의 기본 부위와 같은 규칙) */
export function toMeatCut(option: CutOption): MeatCut {
  return { ...option.server, id: option.server?.id ?? 0, nameEn: option.nameEn, nameKr: option.nameKr };
}

/* ----------------------------------------------------------------------------------------------- */
/* 최근에 고른 부위                                                                                   */
/* ----------------------------------------------------------------------------------------------- */

const RECENT_KEY = 'meati.recentCuts';
const MAX_RECENT = 3;

export async function getRecentCuts(): Promise<string[]> {
  try {
    const list: unknown = JSON.parse((await getItem(RECENT_KEY)) ?? '[]');
    return Array.isArray(list) ? list.filter((n) => typeof n === 'string').slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

export async function addRecentCut(nameEn: string): Promise<void> {
  const list = await getRecentCuts();
  const next = [nameEn, ...list.filter((n) => n !== nameEn)].slice(0, MAX_RECENT);
  // 최근 목록은 저장에 실패해도 흐름을 막지 않는다
  await setItem(RECENT_KEY, JSON.stringify(next)).catch(() => {});
}
