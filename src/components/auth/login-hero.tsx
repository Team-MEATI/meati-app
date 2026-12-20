import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AuthWordmark } from './auth-header';

// 스플래시와 같은 마스코트(그림자·테두리 포함 한 장)를 재사용한다.
const HERO = require('../../../assets/images/splash/mascot.svg');
const CHICKEN = require('../../../assets/images/auth/deco-chicken.svg');
const TIMER = require('../../../assets/images/auth/deco-timer.svg');
const WINE = require('../../../assets/images/auth/deco-wine.svg');
const BOLT_BACK = require('../../../assets/images/auth/deco-bolt-back.svg');
const BOLT_FRONT = require('../../../assets/images/auth/deco-bolt-front.svg');
const BOLT_ICON = require('../../../assets/images/auth/deco-bolt-icon.svg');

export const LOGIN_HERO_HEIGHT = 288.78;
const DESIGN_WIDTH = 402;

/**
 * 로그인 상단 주황 영역 (AU-01 시안, 402 기준 좌표).
 * 가로 위치는 화면 너비에 대한 % 로 환산한다. (웹 SSR 에서도 값이 같도록 useWindowDimensions 를 쓰지 않음)
 */
export function LoginHero() {
  const x = (v: number) => `${(v / DESIGN_WIDTH) * 100}%` as const;

  return (
    <View style={{ height: LOGIN_HERO_HEIGHT }}>
      <View style={[styles.abs, { top: 62.26, left: 0, right: 0, alignItems: 'center' }]}>
        <AuthWordmark />
      </View>

      <Image source={HERO} contentFit="contain" style={[styles.abs, { left: x(113.35), top: 149.45, width: 181.783, height: 119.432 }]} />

      <Image source={WINE} contentFit="fill" style={[styles.abs, { left: x(54.88), top: 140.7, width: 46.064, height: 46.959 }]} />

      <View style={[styles.abs, { left: x(46.84), top: 226.76, width: 43.271, height: 43.271 }, styles.center, { transform: [{ rotate: '-22.42deg' }] }]}>
        <Image source={TIMER} contentFit="fill" style={{ width: 33.138, height: 33.138 }} />
      </View>

      <Image source={BOLT_BACK} contentFit="fill" style={[styles.abs, { left: x(304.82), top: 135.76, width: 24.186, height: 31.815 }]} />
      <Image source={BOLT_FRONT} contentFit="fill" style={[styles.abs, { left: x(303.59), top: 133.34, width: 24.186, height: 31.815 }]} />
      <View style={[styles.abs, { left: x(297.3), top: 131.32, width: 36.238, height: 36.238 }, styles.center, { transform: [{ rotate: '14.86deg' }] }]}>
        <Image source={BOLT_ICON} contentFit="contain" style={{ width: 29.631 * 0.5949, height: 29.631 * 0.8645 }} />
      </View>

      <View style={[styles.abs, { left: x(306.43), top: 218.21, width: 58.253, height: 50.673 }, styles.center, { transform: [{ rotate: '-12.84deg' }] }]}>
        <Image source={CHICKEN} contentFit="fill" style={{ width: 50.526, height: 40.456 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
