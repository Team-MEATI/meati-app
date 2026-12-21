import { Image, type ImageSource } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { FontFamily } from '@/constants/theme';

/**
 * 온보딩 인트로 일러스트 (Figma: OB-01_Onboarding_Scan / OB-02_Onboarding_Fridge / OB-03_Onboarding_BBQ)
 *
 * 시안(402 x 874)의 좌표를 그대로 쓰고, 화면 폭에 맞춰 통째로 확대·축소한다.
 * ART_TOP 은 시안에서 일러스트 영역이 시작하는 y 값이라, 각 좌표는 (시안 y - ART_TOP) 으로 적는다.
 */
const DESIGN_WIDTH = 402;
const ART_TOP = 136;
export const ART_HEIGHT = 384; // 시안 y 136 ~ 520 (제목 텍스트 바로 위까지)

const A = {
  ob1Bg: require('../../../assets/images/onboarding/ob1-bg.svg'),
  ob1StripeLeft: require('../../../assets/images/onboarding/ob1-stripe-left.svg'),
  ob1StripeRight: require('../../../assets/images/onboarding/ob1-stripe-right.svg'),
  ob1PackShadow: require('../../../assets/images/onboarding/ob1-pack-shadow.svg'),
  ob1Pack: require('../../../assets/images/onboarding/ob1-pack.svg'),
  // 공통 DS 체크 아이콘을 흰색으로 칠해서 쓴다
  check: require('../../../assets/images/ui/icon-check.svg'),
  spark: require('../../../assets/images/onboarding/icon-spark.svg'),
  ob2Bg: require('../../../assets/images/onboarding/ob2-bg.svg'),
  ob2StripeLeft: require('../../../assets/images/onboarding/ob2-stripe-left.svg'),
  ob2StripeRight: require('../../../assets/images/onboarding/ob2-stripe-right.svg'),
  ob2Pie: require('../../../assets/images/onboarding/ob2-pie.svg'),
  ob2SteakPlate: require('../../../assets/images/onboarding/ob2-steak-plate.svg'),
  ob2Board: require('../../../assets/images/onboarding/ob2-board.svg'),
  fridge: require('../../../assets/images/onboarding/icon-fridge.svg'),
  chefHat: require('../../../assets/images/onboarding/icon-chef-hat.svg'),
  ob3Bg: require('../../../assets/images/onboarding/ob3-bg.svg'),
  ob3Stripe: require('../../../assets/images/onboarding/ob3-stripe.svg'),
  ob3GrillShadow: require('../../../assets/images/onboarding/ob3-grill-shadow.svg'),
  ob3Grill: require('../../../assets/images/onboarding/ob3-grill.svg'),
  timer: require('../../../assets/images/onboarding/icon-timer.svg'),
  pin: require('../../../assets/images/onboarding/icon-pin.svg'),
};

/* ----------------------------------------------------------------------------------------------- */
/* 배치 헬퍼                                                                                         */
/* ----------------------------------------------------------------------------------------------- */

type Box = { x: number; y: number; w: number; h: number };

/** 시안 좌표(x, 시안 y, w, h)에 놓는다 */
const at = ({ x, y, w, h }: Box) => ({ position: 'absolute' as const, left: x, top: y - ART_TOP, width: w, height: h });

/** 이미지를 시안 좌표에 그대로 놓는다 */
function Img({ src, ...box }: Box & { src: ImageSource }) {
  return <Image source={src} contentFit="fill" style={at(box)} />;
}

/**
 * 회전된 요소. Figma 는 회전 후 바깥 상자(box)와 회전 전 크기(inner)를 주므로,
 * 바깥 상자 가운데에 inner 크기의 요소를 두고 돌린다. flipY 는 시안의 -scale-y-100.
 */
function Rotated({
  rotate,
  flipY,
  inner,
  children,
  ...box
}: Box & { rotate: number; flipY?: boolean; inner?: { w: number; h: number }; children: ReactNode }) {
  return (
    <View style={[at(box), styles.center]}>
      <View
        style={[
          inner && { width: inner.w, height: inner.h },
          { transform: [{ rotate: `${rotate}deg` }, ...(flipY ? [{ scaleY: -1 }] : [])] },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const Fill = ({ src }: { src: ImageSource }) => <Image source={src} contentFit="fill" style={StyleSheet.absoluteFill} />;

/** 알약 모양 스티커 (Best on the BBQ, Label found, Oven & Air Fryer ...) */
function Sticker({
  icon,
  iconSize,
  iconTint,
  label,
  bg,
  color = '#FFFFFF',
  fontSize,
  radius,
  padX,
  gap,
  w,
  h,
}: {
  icon: ImageSource;
  iconSize: number;
  /** 단색 아이콘 색을 바꿀 때 */
  iconTint?: string;
  label: string;
  bg: string;
  color?: string;
  fontSize: number;
  radius: number;
  padX: number;
  gap: number;
  w: number;
  h: number;
}) {
  return (
    <View style={[styles.sticker, { width: w, height: h, backgroundColor: bg, borderRadius: radius, paddingHorizontal: padX, gap }]}>
      <Image source={icon} contentFit="contain" tintColor={iconTint} style={{ width: iconSize, height: iconSize }} />
      <Text style={[styles.stickerText, { color, fontSize, lineHeight: fontSize * 1.2 }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* 화면별 일러스트                                                                                    */
/* ----------------------------------------------------------------------------------------------- */

function ScanArt() {
  return (
    <>
      <Rotated x={-74.18} y={159.31} w={554.709} h={352.427} rotate={6.3} inner={{ w: 525.345, h: 296.591 }}>
        <Fill src={A.ob1Bg} />
      </Rotated>
      <Rotated x={-49.67} y={183.78} w={209.598} h={87.232} rotate={-12.94} flipY inner={{ w: 205.331, h: 42.34 }}>
        <Fill src={A.ob1StripeLeft} />
      </Rotated>
      <Rotated x={258.88} y={439.24} w={208.354} h={61.505} rotate={6.61} flipY inner={{ w: 205.331, h: 38.12 }}>
        <Fill src={A.ob1StripeRight} />
      </Rotated>
      <Img src={A.ob1PackShadow} x={85.91} y={248.13} w={219.709} h={156.625} />

      {/* 고기 팩 + 가격 라벨 (라벨 글자는 시안에서도 텍스트 레이어) */}
      <Rotated x={91.11} y={246.01} w={211.625} h={158.064} rotate={4} inner={{ w: 202.05, h: 144.321 }}>
        <Fill src={A.ob1Pack} />
        <Text style={[styles.packText, { left: 111.13, top: 72.88, fontSize: 5.051, color: '#FFFFFF', fontFamily: FontFamily.bold }]}>
          MSA · GRASS FED
        </Text>
        <Text style={[styles.packText, { left: 111.13, top: 86.59, fontSize: 7.577, color: '#231812', fontFamily: FontFamily.extraBold }]}>
          SCOTCH FILLET
        </Text>
        <Text style={[styles.packText, { left: 111.13, top: 95.97, fontSize: 5.051, color: '#7A6A5E', fontFamily: FontFamily.medium }]}>
          Ribeye Steak · 0.42 kg
        </Text>
        <Text style={[styles.packText, { left: 150.82, top: 112.57, fontSize: 8.659, color: '#FFFFFF', fontFamily: FontFamily.extraBold }]}>
          $12.99
        </Text>
        <View style={styles.detectedLabel} />
      </Rotated>

      <Rotated x={283.96} y={437} w={79.022} h={32.599} rotate={8.95}>
        <Sticker
          icon={A.check}
          iconTint="#FFFFFF"
          iconSize={9.487}
          label="Label found"
          bg="#3D7A47"
          fontSize={8.132}
          radius={10.843}
          padX={8.132}
          gap={4.066}
          w={76.702}
          h={20.919}
        />
      </Rotated>
      <Rotated x={30.54} y={183.78} w={107.839} h={47.045} rotate={-13.51}>
        <Sticker
          icon={A.spark}
          iconSize={9.257}
          label="Best on the BBQ"
          bg="#231812"
          fontSize={8.596}
          radius={13.225}
          padX={9.257}
          gap={3.967}
          w={105.264}
          h={23.109}
        />
      </Rotated>
    </>
  );
}

function FridgeArt() {
  return (
    <>
      <Rotated x={-76.99} y={138.04} w={551.319} h={360.656} rotate={173.7} flipY inner={{ w: 520.968, h: 305.353 }}>
        <Fill src={A.ob2Bg} />
      </Rotated>
      <Rotated x={-53.25} y={193.18} w={282.679} h={90.712} rotate={-10.1} inner={{ w: 279.587, h: 42.34 }}>
        <Fill src={A.ob2StripeLeft} />
      </Rotated>
      <Rotated x={170.12} y={411.53} w={268.684} h={59.3} rotate={-2.89} inner={{ w: 266.707, h: 45.892 }}>
        <Fill src={A.ob2StripeRight} />
      </Rotated>
      <Img src={A.ob2Pie} x={31.42} y={361.31} w={106.045} h={73.364} />
      <Img src={A.ob2SteakPlate} x={125.44} y={246.06} w={179.25} h={138} />
      <Img src={A.ob2Board} x={295.19} y={354.14} w={87.081} h={49.865} />
      <View style={at({ x: 201, y: 416.33, w: 128.293, h: 24 })}>
        <Sticker
          icon={A.fridge}
          iconSize={10.5}
          label="100% Fridge Match"
          bg="#2A201A"
          color="#F7D774"
          fontSize={9.75}
          radius={15}
          padX={10.5}
          gap={4.5}
          w={128.293}
          h={24}
        />
      </View>
      <Rotated x={21.53} y={213.26} w={114.433} h={31.473} rotate={-3.82}>
        <Sticker
          icon={A.chefHat}
          iconSize={11.25}
          label="Oven & Air Fryer"
          bg="#7A2E1E"
          fontSize={9.75}
          radius={15}
          padX={10.5}
          gap={4.5}
          w={113.087}
          h={24}
        />
      </Rotated>
    </>
  );
}

function BbqArt() {
  return (
    <>
      <Rotated x={-85.11} y={138.04} w={551.319} h={360.656} rotate={6.3} inner={{ w: 520.968, h: 305.353 }}>
        <Fill src={A.ob3Bg} />
      </Rotated>
      <Rotated x={205.34} y={400.68} w={227.231} h={50.49} rotate={177.21} flipY inner={{ w: 225.572, h: 39.538 }}>
        <Fill src={A.ob3Stripe} />
      </Rotated>
      <Img src={A.ob3GrillShadow} x={69.18} y={234.64} w={264.475} h={188.614} />
      <Img src={A.ob3Grill} x={81.08} y={249.61} w={245.243} h={158.511} />

      {/* 타이머 카드 스티커 */}
      <Rotated x={12.37} y={150.89} w={96.444} h={69.289} rotate={-15.8}>
        <View style={styles.timerCard}>
          <View style={styles.timerRow}>
            <Image source={A.timer} contentFit="contain" style={{ width: 14.601, height: 14.601 }} />
            <Text style={styles.timerValue}>04:30</Text>
          </View>
          <Text style={styles.timerHint}>Flip now!</Text>
        </View>
      </Rotated>

      <Rotated x={178.1} y={390.28} w={188.418} h={41.743} rotate={3}>
        <Sticker
          icon={A.pin}
          iconSize={14}
          label="Free park BBQ · 350 m"
          bg="#231812"
          fontSize={13}
          radius={20}
          padX={14}
          gap={6}
          w={187}
          h={32}
        />
      </Rotated>
    </>
  );
}

const ARTS = [ScanArt, FridgeArt, BbqArt];

/** index: 0 = OB-01 스캔, 1 = OB-02 냉장고, 2 = OB-03 BBQ */
export function IntroArt({ index }: { index: number }) {
  const { width } = useWindowDimensions();
  const scale = width / DESIGN_WIDTH;
  const Art = ARTS[index];

  return (
    <View style={[styles.frame, { width, height: ART_HEIGHT * scale }]} pointerEvents="none">
      <View style={[styles.canvas, { transform: [{ scale }] }]}>
        <Art />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  canvas: { width: DESIGN_WIDTH, height: ART_HEIGHT },
  center: { alignItems: 'center', justifyContent: 'center' },
  sticker: { flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  stickerText: { fontFamily: FontFamily.semiBold, letterSpacing: -0.05 },
  packText: { position: 'absolute' },
  detectedLabel: {
    position: 'absolute',
    left: 101.02,
    top: 66.26,
    width: 95.777,
    height: 70.849,
    borderRadius: 7.872,
    borderWidth: 1.968,
    borderColor: '#6FBF7A',
    backgroundColor: 'rgba(61, 122, 71, 0.12)',
  },
  timerCard: {
    gap: 1.46,
    paddingHorizontal: 11.681,
    paddingVertical: 8.761,
    borderRadius: 16.062,
    borderWidth: 0.73,
    borderColor: '#EAE0D5',
    backgroundColor: '#FFFFFF',
  },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 4.38 },
  timerValue: { fontFamily: FontFamily.bold, fontSize: 14.601, lineHeight: 16.06, letterSpacing: -0.29, color: '#231812' },
  timerHint: { fontFamily: FontFamily.semiBold, fontSize: 9.491, lineHeight: 11.39, letterSpacing: -0.05, color: '#E86A24' },
});
