/**
 * 디자인 토큰 (Figma: component / DS · BB 변수)
 * 색상·폰트·간격·라운드·그림자를 한 곳에 모아 둔다. 컴포넌트는 여기 값만 참조한다.
 * 디자인이 바뀌면 이 파일의 값만 교체하면 된다.
 */

import '@/global.css';

import { Platform, type TextStyle } from 'react-native';

/** 원색 팔레트. 컴포넌트에서는 직접 쓰지 말고 아래 Palette(의미 토큰)를 쓴다. */
const Raw = {
  orange500: '#FF590F',
  orange400: '#FF6A2B',
  orange100: '#FFE2D5',
  orange50: '#FFEBE2',
  cream: '#FFF9F2',
  warm: '#F3ECE3',
  maroon: '#5B1A20',
  espresso: '#310C00',
  ink: '#231812',
  brown700: '#39322D',
  brown600: '#5A4F45',
  brown500: '#6E655E',
  brown400: '#7A6A5E',
  brown300: '#A89A8E',
  brown200: '#C8BFB8',
  gray600: '#868686',
  gray400: '#BABABA',
  gray300: '#D1D1D1',
  gray250: '#DADADA',
  gray200: '#E0E0E0',
  gray150: '#E4E4E4',
  gray100: '#EDEDED',
  gray75: '#EEEEEE',
  gray50: '#F5F5F7',
  gray25: '#F8F8F8',
  white: '#FFFFFF',
  green500: '#05B602',
  green50: '#E0FFE3',
  // 시안에 아직 없는 색: 레시피 난이도 Hard 용 임시값
  red600: '#E02424',
  red50: '#FFE4E4',
} as const;

/** 의미(semantic) 색상 토큰 — Figma `--bb-*` 변수와 1:1 대응 */
export const Palette = {
  // background
  bgCanvas: Raw.white,
  bgBrand: Raw.orange500,
  bgBrandSoft: Raw.orange100,
  bgBrandSubtle: Raw.orange50,
  bgBrandTint: Raw.cream,
  bgMaroon: Raw.maroon,
  bgBrandStrong: Raw.orange400,
  /** 하단 탭바 알약 배경 */
  bgNav: Raw.espresso,
  bgWarm: Raw.warm,
  bgSubtle: Raw.gray25,
  bgMuted: Raw.gray50,
  bgCard: Raw.gray75,
  bgDisabled: Raw.gray300,
  bgSuccessSoft: Raw.green50,
  bgDangerSoft: Raw.red50,
  bgOverlay: 'rgba(0, 0, 0, 0.6)',

  // text
  textPrimary: Raw.ink,
  textSecondary: Raw.brown400,
  textTertiary: Raw.brown300,
  textValue: Raw.brown600,
  textOption: Raw.brown700,
  textMuted: Raw.gray600,
  textHint: Raw.gray300,
  textDivider: Raw.gray400,
  textOnBrand: Raw.white,
  textBrand: Raw.orange500,
  textBrandStrong: Raw.orange400,
  textMaroon: Raw.maroon,
  textSuccess: Raw.green500,
  textDanger: Raw.red600,

  // border
  borderDefault: Raw.gray100,
  borderStrong: Raw.gray150,
  borderDivider: Raw.gray250,
  borderBrand: Raw.orange400,
  borderBrandStrong: Raw.orange500,

  // icon
  iconDefault: Raw.brown600,
  iconPlaceholder: Raw.brown300,
  iconMuted: Raw.brown200,
  iconInactive: Raw.brown500,
  iconHint: Raw.gray300,
  iconDisabled: Raw.gray200,
  iconBrand: Raw.orange500,
  iconOnBrand: Raw.white,
  iconSuccess: Raw.green500,
} as const;

export type PaletteColor = keyof typeof Palette;

/** 간격 (Figma --bb-spacing-*) */
export const Spacing = {
  xxs: 4,
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** 모서리 (Figma --bb-radius-*) */
export const Radius = {
  sm: 12,
  md: 18,
  lg: 22,
  xl: 24,
  xxl: 28,
  /** 하단 시트 상단 모서리 (Guest Modal 시안 기준) */
  sheet: 32,
  full: 999,
} as const;

/** 그림자 (Figma BB/Shadow/Soft) */
export const Shadow = {
  soft: '0px 4px 8.4px 0px #00000008',
} as const;

/**
 * 폰트 패밀리 이름. 파일은 assets/fonts, 로드는 app/_layout 의 useFonts 에서 한다.
 * 커스텀 폰트는 굵기마다 파일(패밀리)이 따로라서, 굵기는 fontWeight 가 아니라 fontFamily 로 고른다.
 * (안드로이드는 커스텀 폰트에 fontWeight 를 주면 무시하거나 가짜 볼드를 입힌다)
 */
export const FontFamily = {
  regular: 'Pretendard-Regular',
  medium: 'Pretendard-Medium',
  semiBold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
  extraBold: 'Pretendard-ExtraBold',
  /** SUITE 가변 폰트 — 굵기 조절이 플랫폼마다 달라 기본 굵기로 쓴다 */
  suite: 'SUITE',
} as const;

/** useFonts 에 넘기는 폰트 맵 */
export const FontAssets = {
  [FontFamily.regular]: require('../../assets/fonts/Pretendard-Regular.otf'),
  [FontFamily.medium]: require('../../assets/fonts/Pretendard-Medium.otf'),
  [FontFamily.semiBold]: require('../../assets/fonts/Pretendard-SemiBold.otf'),
  [FontFamily.bold]: require('../../assets/fonts/Pretendard-Bold.otf'),
  [FontFamily.extraBold]: require('../../assets/fonts/Pretendard-ExtraBold.otf'),
  [FontFamily.suite]: require('../../assets/fonts/SUITE-Variable.ttf'),
};

const FAMILY_BY_WEIGHT = {
  '400': FontFamily.regular,
  '500': FontFamily.medium,
  '600': FontFamily.semiBold,
  '700': FontFamily.bold,
} as const;

/**
 * 타이포그래피 (Figma BB/* 텍스트 스타일) — Pretendard
 * letterSpacing 은 시안의 -1% 를 px 로 환산한 값.
 */
const text = (fontSize: number, lineHeight: number, weight: keyof typeof FAMILY_BY_WEIGHT): TextStyle => ({
  fontFamily: FAMILY_BY_WEIGHT[weight],
  fontSize,
  lineHeight: Math.round(fontSize * lineHeight * 100) / 100,
  letterSpacing: -fontSize * 0.01,
});

export const Typography = {
  heading18Bold: text(18, 1.3, '700'),
  heading16Bold: text(16, 1.3, '700'),
  body16Medium: text(16, 1.3, '500'),
  body16SemiBold: text(16, 1.3, '600'),
  body14Regular: text(14, 1.35, '400'),
  body14Medium: text(14, 1.35, '500'),
  body14SemiBold: text(14, 1.35, '600'),
  body13Regular: text(13, 1.35, '400'),
  body13Medium: text(13, 1.35, '500'),
  caption12Medium: text(12, 1.3, '500'),
  caption12Bold: text(12, 1.3, '700'),
  caption11Medium: text(11, 1.25, '500'),
  label10Medium: text(10, 1.2, '500'),
  label10Bold: text(10, 1.2, '700'),
  label9Regular: text(9, 1.3, '400'),
  sticker: text(8.59, 1.2, '600'),
} as const;

export type TypographyVariant = keyof typeof Typography;

/* ---------------------------------------------------------------------------------------------- */
/* 아래는 Expo 템플릿에서 쓰던 라이트/다크 색상 (ThemedText·ThemedView 에서 사용)                       */
/* ---------------------------------------------------------------------------------------------- */

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
