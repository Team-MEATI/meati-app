import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Palette } from '@/constants/theme';

// Figma: DS / Icons — 단색 SVG 를 tintColor 로 색만 바꿔 쓴다.
// ratio: 아이콘 박스 대비 실제 글리프 크기 (시안의 inset 값)
const ICONS = {
  mail: { source: require('../../../assets/images/ui/icon-mail.svg'), ratio: 0.8 },
  lock: { source: require('../../../assets/images/ui/icon-lock.svg'), ratio: 0.8 },
  user: { source: require('../../../assets/images/ui/icon-user.svg'), ratio: 0.8 },
  eye: { source: require('../../../assets/images/ui/icon-eye.svg'), ratio: 0.8 },
  'eye-closed': { source: require('../../../assets/images/ui/icon-eye-closed.svg'), ratio: 0.8 },
  info: { source: require('../../../assets/images/ui/icon-info.svg'), ratio: 0.8 },
  'circle-check': { source: require('../../../assets/images/ui/icon-circle-check.svg'), ratio: 0.8 },
  plus: { source: require('../../../assets/images/ui/icon-plus.svg'), ratio: 0.8 },
  check: { source: require('../../../assets/images/ui/icon-check.svg'), ratio: 1.33 },
  'check-bold': { source: require('../../../assets/images/ui/icon-check-bold.svg'), ratio: 0.97 },
  meat: { source: require('../../../assets/images/ui/icon-meat.svg'), ratio: 0.9 },
  'tab-home': { source: require('../../../assets/images/ui/icon-tab-home.svg'), ratio: 1 },
  'tab-recipe': { source: require('../../../assets/images/ui/icon-tab-recipe.svg'), ratio: 1 },
  'tab-community': { source: require('../../../assets/images/ui/icon-tab-community.svg'), ratio: 1 },
  'tab-map': { source: require('../../../assets/images/ui/icon-tab-map.svg'), ratio: 1 },
} as const;

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName;
  /** 아이콘 박스 크기 (기본 20) */
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function Icon({ name, size = 20, color = Palette.iconDefault, style }: Props) {
  const { source, ratio } = ICONS[name];
  const glyph = size * ratio;
  return (
    <View style={[styles.box, { width: size, height: size }, style]}>
      <Image source={source} contentFit="contain" tintColor={color} style={{ width: glyph, height: glyph }} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
});
