// Generated from Figma AU-09_Welcome (2732:1408). Coordinates are in the 402x874 design frame.
export const WELCOME_ART_WIDTH = 402;
export const WELCOME_ART_HEIGHT = 874;

export const WELCOME_SOURCES = {
  'bolt': require('../../assets/images/welcome/bolt.svg'),
  'cash': require('../../assets/images/welcome/cash.svg'),
  'chicken': require('../../assets/images/welcome/chicken.svg'),
  'conf-a': require('../../assets/images/welcome/conf-a.svg'),
  'conf-b': require('../../assets/images/welcome/conf-b.svg'),
  'conf-c': require('../../assets/images/welcome/conf-c.svg'),
  'conf-d': require('../../assets/images/welcome/conf-d.svg'),
  'conf-e': require('../../assets/images/welcome/conf-e.svg'),
  'conf-f': require('../../assets/images/welcome/conf-f.svg'),
  'conf-g': require('../../assets/images/welcome/conf-g.svg'),
  'conf-h': require('../../assets/images/welcome/conf-h.svg'),
  'dot': require('../../assets/images/welcome/dot.svg'),
  'dot2': require('../../assets/images/welcome/dot2.svg'),
  'duo': require('../../assets/images/welcome/duo.svg'),
  'flame': require('../../assets/images/welcome/flame.svg'),
  'glasses': require('../../assets/images/welcome/glasses.svg'),
  'steak': require('../../assets/images/welcome/steak.svg'),
  'timer': require('../../assets/images/welcome/timer.svg'),
} as const;

export type WelcomePiece = {
  src: keyof typeof WELCOME_SOURCES;
  left: number;
  top: number;
  width: number;
  height: number;
  innerWidth: number;
  innerHeight: number;
  rotate: number;
  bleed?: boolean;
  inset?: { left: number; top: number; width: number; height: number };
};

export const WELCOME_PIECES: WelcomePiece[] = [
  { src: 'steak', left: 229.2, top: 364.8, width: 138.29, height: 151.86, innerWidth: 138.29, innerHeight: 151.86, rotate: 0 },
  { src: 'flame', left: 34.49, top: 258.97, width: 149.85, height: 146.9, innerWidth: 149.85, innerHeight: 146.9, rotate: 0 },
  { src: 'duo', left: 26.55, top: 492.79, width: 228.62, height: 186.51, innerWidth: 228.62, innerHeight: 186.51, rotate: 0 },
  { src: 'glasses', left: 275.83, top: 561.97, width: 80.36, height: 80.47, innerWidth: 80.36, innerHeight: 80.47, rotate: 0 },
  { src: 'timer', left: 220.47, top: 298.7, width: 43.27, height: 43.27, innerWidth: 43.27, innerHeight: 43.27, rotate: 0 },
  { src: 'chicken', left: 125.4, top: 432.23, width: 69.63, height: 61.73, innerWidth: 69.63, innerHeight: 61.73, rotate: 0 },
  { src: 'bolt', left: 27.87, top: 664.71, width: 55.24, height: 55.26, innerWidth: 55.24, innerHeight: 55.26, rotate: 0 },
  { src: 'conf-a', left: 314.89, top: 262.79, width: 8.38, height: 12.95, innerWidth: 6.99, innerHeight: 12.21, rotate: -173.24 },
  { src: 'conf-b', left: 329.59, top: 300.97, width: 10.9, height: 10.03, innerWidth: 5.45, innerHeight: 9.52, rotate: -126.25 },
  { src: 'conf-c', left: 271.24, top: 265.02, width: 7.68, height: 9.62, innerWidth: 4.82, innerHeight: 8.41, rotate: -157.43 },
  { src: 'dot', left: 354.24, top: 273.64, width: 4.74, height: 4.74, innerWidth: 4.74, innerHeight: 4.74, rotate: 0 },
  { src: 'conf-d', left: 47.46, top: 471.72, width: 7.33, height: 12.4, innerWidth: 6.99, innerHeight: 12.21, rotate: 1.6 },
  { src: 'conf-e', left: 26.55, top: 437.58, width: 10.75, height: 10.39, innerWidth: 5.45, innerHeight: 9.52, rotate: 48.59 },
  { src: 'conf-f', left: 94.84, top: 493.35, width: 7.12, height: 9.47, innerWidth: 4.82, innerHeight: 8.41, rotate: 17.41 },
  { src: 'conf-g', left: 341.99, top: 539.5, width: 14.04, height: 12.54, innerWidth: 6.99, innerHeight: 12.21, rotate: -56.78 },
  { src: 'dot2', left: 366.41, top: 600.97, width: 4.74, height: 4.74, innerWidth: 4.74, innerHeight: 4.74, rotate: 0 },
  { src: 'conf-h', left: 115.66, top: 687.35, width: 13.24, height: 13.83, innerWidth: 6.99, innerHeight: 12.21, rotate: 40.43 },
  { src: 'dot', left: 148.85, top: 702.97, width: 4.74, height: 4.74, innerWidth: 4.74, innerHeight: 4.74, rotate: 0 },
  { src: 'cash', left: 204.01, top: 660.85, width: 46.33, height: 40.33, innerWidth: 46.33, innerHeight: 40.33, rotate: 0 },
];
