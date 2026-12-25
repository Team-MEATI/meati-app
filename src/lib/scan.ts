import { apiFetch } from './api';
import type { FridgeItem } from './fridge-store';

/**
 * 라벨 스캔 흐름 (MT-01 카메라 → MT-01 Analyzing → MT-02 결과).
 *
 * 서버 OCR(#19)·매칭(#20 POST /scan/match)이 아직 없어서, 지금은
 *  1) OCR 단계(recognizeLabel)만 정해진 결과를 돌려주는 mock 이고
 *  2) 부위 매칭은 이미 있는 GET /meat-cuts?search= 로 실제 DB 값을 가져온다.
 *     (네트워크가 안 되면 아래 FALLBACK_CUT 으로 넘어가 데모가 멈추지 않는다)
 * 서버 OCR 이 붙으면 recognizeLabel 만 실제 API 호출로 바꾸면 된다.
 */

/* ----------------------------------------------------------------------------------------------- */
/* 찍은 사진 · 결과를 화면 사이에 넘기는 작은 저장소                                                  */
/* (웹에서는 사진이 data URI 라 URL 파라미터로 넘기기엔 너무 길다)                                     */
/* ----------------------------------------------------------------------------------------------- */

export type MeatCut = {
  id: number;
  nameEn: string;
  nameKr: string;
  description?: string;
  cookingUse?: string;
  productionType?: string | null;
  msaInfo?: string | null;
  imageUrl?: string | null;
  /** false 면 굽기 타이머를 쓸 수 없는 부위 (양지·다진 고기 등) */
  timerSupported?: boolean;
};

export type OcrResult = {
  /** 라벨에서 읽은 부위 이름 (영문) */
  cutText: string;
  /** 라벨 가격 (호주 달러) */
  priceText: string | null;
  /** 원문 전체 (디버그용) */
  rawText: string;
};

export type ScanResult = {
  photo: number | string;
  ocr: OcrResult;
  cut: MeatCut;
  /** 서버에서 찾은 부위면 true, 네트워크 실패로 기본값을 쓴 경우 false */
  fromServer: boolean;
  /** 한국 마트 기준 비교 가격 (아직 데이터 없음 → 데모 고정값) */
  krwPriceText: string;
  traits: { label: string; icon: 'spark' | 'star' | 'flame' | 'check' }[];
  /** 사용자가 부위를 직접 바꿨으면 true */
  cutEdited?: boolean;
  /** 추천 레시피에 필요한 재료 (냉장고와 비교) */
  pairingIngredients: string[];
};

/** 카메라를 못 쓸 때(웹·권한 거부) 데모에서 대신 쓰는 라벨 사진 */
export const SAMPLE_LABEL_PHOTO = require('../../assets/images/scan/sample-label.jpg');

/** 갤러리에서 고른, 아직 자르기 전 사진 */
let pickedPhoto: string | null = null;

let session: { photo: number | string | null; result: ScanResult | null } = { photo: null, result: null };

export const scanSession = {
  start(photo: number | string) {
    session = { photo, result: null };
  },
  setPicked(uri: string) {
    pickedPhoto = uri;
  },
  get picked() {
    return pickedPhoto;
  },
  get photo() {
    return session.photo ?? SAMPLE_LABEL_PHOTO;
  },
  setResult(result: ScanResult) {
    session.result = result;
  },
  /** 사용자가 부위를 직접 바꿨을 때 (바텀시트·부위 검색). 라벨에서 읽은 가격·특징은 그대로 둔다 */
  changeCut(cut: MeatCut, info: { bestFor: string[]; stats: { tenderness: number; marbling: number } | null }) {
    if (!session.result) return null;
    session.result = { ...session.result, cut, traits: traitsFor(info), cutEdited: true };
    return session.result;
  },
  get result() {
    return session.result;
  },
};

/* ----------------------------------------------------------------------------------------------- */
/* 1단계: OCR (mock)                                                                                 */
/* ----------------------------------------------------------------------------------------------- */

/** 데모에서 "읽은 것으로" 할 라벨. 시연용 라벨 사진(Coles Quick Cook Scotch Fillet)과 맞춰 둔다 */
const MOCK_OCR: OcrResult = {
  cutText: 'SCOTCH FILLET',
  priceText: '$12.99',
  rawText: 'AUSTRALIAN BEEF QUICK COOK SCOTCH FILLET 170g BEST BEFORE 05.12.19',
};

/** 라벨을 읽지 못하면 null → 스캔 실패 화면(/scan-fail) */
// TODO(#19): 서버 OCR 이 생기면 사진을 업로드하고 응답을 그대로 돌려준다. 글자를 못 읽었으면 null 을 돌려준다.
export async function recognizeLabel(_photo: number | string, { simulateFail = false } = {}): Promise<OcrResult | null> {
  if (simulateFail) return null;
  return MOCK_OCR;
}

/* ----------------------------------------------------------------------------------------------- */
/* 2단계: 한국 부위 매칭                                                                              */
/* ----------------------------------------------------------------------------------------------- */

/** 호주 라벨 이름 → 서버 검색어 후보 (앞에서부터 찾는다). #20 매칭 API 가 생기면 서버로 옮긴다 */
const CUT_ALIASES: Record<string, string[]> = {
  'SCOTCH FILLET': ['Scotch', 'Ribeye', 'Rib eye', '꽃등심', '등심'],
  'RIB EYE': ['Ribeye', 'Rib eye', 'Scotch', '꽃등심'],
  'EYE FILLET': ['Tenderloin', 'Eye fillet', '안심'],
  PORTERHOUSE: ['Sirloin', 'Striploin', 'Porterhouse', '채끝'],
  RUMP: ['Rump', '우둔', '설도'],
};

/** 서버를 못 쓸 때 보여줄 기본 부위 */
const FALLBACK_CUT: MeatCut = { id: 0, nameEn: 'Ribeye', nameKr: '꽃등심' };

export async function matchKoreanCut(ocr: OcrResult): Promise<{ cut: MeatCut; fromServer: boolean }> {
  const keywords = CUT_ALIASES[ocr.cutText.toUpperCase()] ?? [ocr.cutText];
  for (const keyword of keywords) {
    try {
      const cuts = await apiFetch<MeatCut[]>(`/meat-cuts?search=${encodeURIComponent(keyword)}`, { auth: false });
      if (cuts.length > 0) return { cut: cuts[0], fromServer: true };
    } catch {
      // 네트워크 오류면 더 시도해도 같으니 바로 기본값으로
      break;
    }
  }
  return { cut: FALLBACK_CUT, fromServer: false };
}

/* ----------------------------------------------------------------------------------------------- */
/* 3단계: 냉장고 재료 비교                                                                            */
/* ----------------------------------------------------------------------------------------------- */

/** 추천 레시피(Garlic Butter Steak)에 쓰는 재료. 레시피 추천 API 가 생기면 서버 값으로 바꾼다 */
export const PAIRING_INGREDIENTS = ['Garlic', 'Butter', 'Rosemary'];

export function fridgeMatches(items: FridgeItem[], needed: string[] = PAIRING_INGREDIENTS) {
  const have = new Set(items.map((it) => it.name.trim().toLowerCase()));
  return needed.map((name) => ({
    name,
    item: items.find((it) => it.name.trim().toLowerCase() === name.toLowerCase()),
    ready: have.has(name.toLowerCase()),
  }));
}

/** 결과 화면에 필요한 고정 데모 값 (가격 비교·특징 칩) */
export function buildResult(photo: number | string, ocr: OcrResult, cut: MeatCut, fromServer: boolean): ScanResult {
  return {
    photo,
    ocr,
    cut,
    fromServer,
    krwPriceText: '₩18,000',
    traits: [
      { label: 'Grass Fed', icon: 'spark' },
      { label: 'MSA', icon: 'star' },
      { label: 'Grill', icon: 'flame' },
      { label: 'Juicy', icon: 'check' },
    ],
    pairingIngredients: PAIRING_INGREDIENTS,
  };
}

/** 부위를 바꾸면 라벨 특징(Grass Fed·MSA)은 두고 조리법·식감 칩만 그 부위에 맞춘다 */
function traitsFor({
  bestFor,
  stats,
}: {
  bestFor: string[];
  stats: { tenderness: number; marbling: number } | null;
}): ScanResult['traits'] {
  const traits: ScanResult['traits'] = [
    { label: 'Grass Fed', icon: 'spark' },
    { label: 'MSA', icon: 'star' },
  ];
  if (bestFor[0]) traits.push({ label: bestFor[0], icon: 'flame' });
  if (stats) {
    const texture = stats.marbling >= 4 ? 'Juicy' : stats.tenderness >= 4 ? 'Tender' : 'Lean';
    traits.push({ label: texture, icon: 'check' });
  }
  return traits;
}

/** 단계가 너무 빨리 끝나 화면이 번쩍 넘어가지 않도록 최소 시간을 보장한다 */
export async function atLeast<T>(ms: number, task: Promise<T>): Promise<T> {
  const [value] = await Promise.all([task, new Promise((r) => setTimeout(r, ms))]);
  return value;
}
