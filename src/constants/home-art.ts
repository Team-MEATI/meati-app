import type { ArtLayer } from '@/components/home/layered-art';

/**
 * 홈(HM-01) 일러스트 조각 배치 — Figma 노드의 inset 퍼센트 값을 그대로 옮긴 것.
 * 조각 SVG 는 assets/images/home 에 있다.
 */

/** 냉장고 카드 왼쪽 위 미티 캐릭터 (Figma 20:7151). 카드 173×278 기준 */
export const FRIDGE_MASCOT: ArtLayer[] = [
  { source: require('../../assets/images/home/fridge-mascot/m0.svg'), inset: [7.78, 71.1, 76.39, 9.25] },
  { source: require('../../assets/images/home/fridge-mascot/m1.svg'), inset: [8.87, 72.22, 77.26, 13.09] },
  {
    source: require('../../assets/images/home/fridge-mascot/m2.svg'),
    inset: [18.83, 76.58, 78.43, 19.26],
    bleed: ['-4.04%', '-4.27%', '-4.04%', '-4.27%'],
  },
  { source: require('../../assets/images/home/fridge-mascot/m3.svg'), inset: [14.94, 74.54, 81.36, 20.05] },
  { source: require('../../assets/images/home/fridge-mascot/m3.svg'), inset: [14.94, 78.35, 81.36, 16.25] },
  { source: require('../../assets/images/home/fridge-mascot/m5.svg'), inset: [15.46, 78.85, 82.28, 18.23] },
  { source: require('../../assets/images/home/fridge-mascot/m6.svg'), inset: [15.4, 75.05, 82.22, 22.07] },
  { source: require('../../assets/images/home/fridge-mascot/m7.svg'), inset: [8.64, 82.81, 76.67, 9.66] },
];

/** 냉장고 카드 오른쪽 아래 장식 (Figma 20:7141) */
export const FRIDGE_DECO: ArtLayer[] = [
  { source: require('../../assets/images/home/fridge-deco.svg'), inset: [41.85, -13.11, 31, 35.26] },
];

/** 가이드 카드 썸네일의 미티이 캐릭터 둘 (Figma 2831:1724). 60×36.553 박스 기준 */
export const GUIDE_MASCOTS: ArtLayer[] = [
  { source: require('../../assets/images/home/thumb/g8.svg'), inset: [56.97, 49.93, 21.57, 40.79] },
  {
    source: require('../../assets/images/home/thumb/g9.svg'),
    inset: [47.23, 84.76, 13.26, 1.09],
    bleed: ['-2.24%', '-3.81%', '-0.9%', '-1.52%'],
  },
  { source: require('../../assets/images/home/thumb/g10.svg'), inset: [68.75, 34.85, 1.89, 51.3] },
  { source: require('../../assets/images/home/thumb/g11.svg'), inset: [72.5, 36.13, 3.98, 52.58] },
  { source: require('../../assets/images/home/thumb/g12.svg'), inset: [74.67, 19.25, 0, 59.71] },
  {
    source: require('../../assets/images/home/thumb/g13.svg'),
    inset: [47.7, 0.64, 29.25, 70.8],
    bleed: ['-3.84%', '-1.89%', '-3.84%', '-1.89%'],
  },
  { source: require('../../assets/images/home/thumb/g14.svg'), inset: [7.68, 19.46, 20.7, 45.88] },
  { source: require('../../assets/images/home/thumb/g15.svg'), inset: [11.28, 39.74, 23.17, 47.16] },
  { source: require('../../assets/images/home/thumb/g16.svg'), inset: [70.13, 66.15, 1.5, 17.03] },
  { source: require('../../assets/images/home/thumb/g17.svg'), inset: [72.23, 67.43, 3.59, 18.31] },
  { source: require('../../assets/images/home/thumb/g18.svg'), inset: [69.12, 48.44, 0.69, 26.97] },
  { source: require('../../assets/images/home/thumb/g19.svg'), inset: [0, 48.7, 26.68, 8.99] },
  {
    source: require('../../assets/images/home/thumb/v0.svg'),
    inset: [62.89, 84.57, 11.89, 0.26],
    bleed: ['-1.63%', '-1.42%', '-1.4%', '-1.42%'],
  },
  { source: require('../../assets/images/home/thumb/v1.svg'), inset: [23.18, 54.58, 32.95, 20.19] },
  {
    source: require('../../assets/images/home/thumb/g20.svg'),
    inset: [46.48, 57.18, 44.44, 23.7],
    bleed: ['-6.82%', '-1.97%', '-6.81%', '-1.97%'],
  },
  { source: require('../../assets/images/home/thumb/g21.svg'), inset: [12.62, 21.44, 24.65, 52.66] },
  {
    source: require('../../assets/images/home/thumb/g22.svg'),
    inset: [57.68, 29.13, 36.41, 63.53],
    bleed: ['-11.96%', '-5.87%', '-11.97%', '-5.87%'],
  },
  { source: require('../../assets/images/home/thumb/v2.svg'), inset: [71.22, 61.63, 24.14, 28.25] },
  { source: require('../../assets/images/home/thumb/g23.svg'), inset: [40.09, 25.53, 43.18, 64.93] },
  { source: require('../../assets/images/home/thumb/g23.svg'), inset: [40.09, 32.24, 43.18, 58.22] },
  { source: require('../../assets/images/home/thumb/g25.svg'), inset: [42.43, 33.14, 47.36, 61.73] },
  { source: require('../../assets/images/home/thumb/g26.svg'), inset: [42.17, 26.43, 47.08, 68.5] },
  // 높이 0 인 선 — 위아래로 0.26px 씩 넘친다
  {
    source: require('../../assets/images/home/thumb/v3.svg'),
    inset: [57.58, 64.71, 42.42, 31.08],
    bleed: [-0.26, '-10.25%', -0.26, '-10.25%'],
  },
];
