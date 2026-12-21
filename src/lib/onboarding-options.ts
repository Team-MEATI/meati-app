import type { Doneness } from './users-api';

/** OB-05 굽기 정도 선택지 (Figma: OB-05_Doneness) */
export const DONENESS_OPTIONS: { value: Doneness; title: string; subtitle: string }[] = [
  { value: 'rare', title: 'Rare', subtitle: '49°C inside' },
  { value: 'medium_rare', title: 'Medium Rare', subtitle: '54°C inside' },
  { value: 'medium', title: 'Medium', subtitle: '60°C inside' },
  { value: 'well_done', title: 'Well-Done', subtitle: '71°C inside' },
];

/**
 * OB-06 단골 마트 선택지 (Figma: OB-06_Mart). 시안처럼 두 줄로 나눠 보여 준다.
 * 서버에는 이 이름 문자열 그대로 preferredMarts 로 보낸다.
 */
export const MART_ROWS: string[][] = [
  ['Woolworths', 'Coles', 'Costco', 'IGA'],
  ['Asian Mart', 'ALDI', 'Harris Farm', 'Local Butcher'],
];

export const ALL_MARTS = MART_ROWS.flat();
