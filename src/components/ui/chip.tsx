import { Image, type ImageSource } from 'expo-image';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { Palette, Radius, Typography } from '@/constants/theme';

const BADGE_PLACEHOLDER = require('../../../assets/images/ui/chip-badge.svg');

// Figma: DS / Chip — 다중 선택 칩 (단골 마트, 필터). badge 자리에 매장 로고가 들어간다.
type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** 매장 로고 등. true 면 빈 원형 배지를 보여 준다 */
  badge?: ImageSource | true;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Chip({ label, selected = false, onPress, badge, disabled, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected, disabled: !!disabled }}
      style={({ pressed }) => [
        styles.base,
        selected ? styles.selected : styles.default,
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {!!badge && (
        <Image source={badge === true ? BADGE_PLACEHOLDER : badge} contentFit="cover" style={styles.badge} />
      )}
      <Text style={selected ? styles.labelSelected : styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    padding: 10,
    borderRadius: Radius.full,
    // 선택/해제 시 크기가 흔들리지 않도록 테두리 자리를 항상 잡아 둔다
    borderWidth: 1,
  },
  default: { backgroundColor: Palette.bgSubtle, borderColor: 'transparent' },
  selected: { backgroundColor: Palette.bgBrandSoft, borderColor: Palette.borderBrandStrong },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85 },
  badge: { width: 17, height: 17, borderRadius: 8.5, overflow: 'hidden' },
  label: { ...Typography.caption12Medium, color: Palette.textMuted },
  labelSelected: { ...Typography.caption12Bold, color: Palette.textBrand },
});
