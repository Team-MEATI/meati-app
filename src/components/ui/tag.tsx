import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Palette, Radius, Typography } from '@/constants/theme';

import { Icon } from './icon';

// Figma: DS / Tag — 작은 스티커 라벨
// 비밀번호 조건(neutral → success), 레시피 난이도(success = Easy, brand = Medium, danger = Hard), 시간(white)
export type TagType = 'neutral' | 'success' | 'brand' | 'danger' | 'white';

type Props = {
  label: string;
  type?: TagType;
  /** 앞에 체크 아이콘 표시 (기본 true) */
  showIcon?: boolean;
  style?: StyleProp<ViewStyle>;
};

const COLORS: Record<TagType, { bg: string; fg: string }> = {
  neutral: { bg: Palette.bgSubtle, fg: Palette.textMuted },
  success: { bg: Palette.bgSuccessSoft, fg: Palette.textSuccess },
  brand: { bg: Palette.bgBrandTint, fg: Palette.textBrandStrong },
  danger: { bg: Palette.bgDangerSoft, fg: Palette.textDanger },
  white: { bg: Palette.bgCanvas, fg: Palette.textPrimary },
};

export function Tag({ label, type = 'neutral', showIcon = true, style }: Props) {
  const { bg, fg } = COLORS[type];
  return (
    <View style={[styles.base, { backgroundColor: bg }, style]}>
      {showIcon && <Icon name={type === 'success' ? 'check-bold' : 'check'} size={9} color={fg} />}
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 3.83,
    paddingHorizontal: 7.67,
    paddingVertical: 3.83,
    borderRadius: Radius.full,
  },
  label: Typography.sticker,
});
