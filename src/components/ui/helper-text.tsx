import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Palette, Spacing, Typography } from '@/constants/theme';

import { Icon } from './icon';

// Figma: DS / Helper Text — info(안내), success(확인), error(검증 실패)
export type HelperTextType = 'info' | 'success' | 'error';

type Props = {
  text: string;
  type?: HelperTextType;
  style?: StyleProp<ViewStyle>;
};

export function HelperText({ text, type = 'info', style }: Props) {
  const color = type === 'info' ? Palette.textHint : Palette.textBrand;
  return (
    <View
      style={[styles.row, style]}
      accessibilityRole={type === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion={type === 'error' ? 'polite' : undefined}
    >
      <Icon name={type === 'success' ? 'circle-check' : 'info'} size={16} color={color} />
      <Text style={[styles.text, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  text: { ...Typography.caption12Medium, flexShrink: 1 },
});
