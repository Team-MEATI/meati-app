import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { AuthColors } from '@/constants/auth-theme';
import { FontFamily } from '@/constants/theme';

const WORDMARK_BACK = require('../../../assets/images/splash/wordmark-back.png');
const WORDMARK_FRONT = require('../../../assets/images/splash/wordmark-front.png');

/** 주황 헤더 영역의 MEATI 워드마크 + 태그라인 (141.9 x 67.7 기준) */
export function AuthWordmark() {
  return (
    <View style={styles.wrap} accessible accessibilityRole="image" accessibilityLabel="MEATI">
      <Image source={WORDMARK_BACK} contentFit="fill" style={styles.back} />
      <Image source={WORDMARK_FRONT} contentFit="fill" style={styles.front} />
      <Text style={styles.tagline}>Your Aussie Beef & BBQ buddy</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: 144, height: 72, alignItems: 'center' },
  back: { position: 'absolute', top: 4.06, left: 3.4, width: 141.948, height: 67.713 },
  front: { position: 'absolute', top: 0, left: 1.1, width: 141.948, height: 67.713 },
  tagline: {
    position: 'absolute',
    top: 60.7,
    fontSize: 9,
    lineHeight: 10.8,
    fontFamily: FontFamily.bold,
    letterSpacing: -0.045,
    color: AuthColors.tagline,
  },
});
