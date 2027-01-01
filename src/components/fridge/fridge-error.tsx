import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Palette, Radius, Spacing, Typography } from '@/constants/theme';

type Props = {
  message: string;
  /** 서버 값으로 다시 맞춘다 */
  onRetry: () => void;
  style?: StyleProp<ViewStyle>;
};

/** 냉장고를 불러오거나 저장하지 못했을 때의 안내 줄 (시안 없음) */
export function FridgeError({ message, onRetry, style }: Props) {
  return (
    <View style={[styles.box, style]} accessibilityRole="alert">
      <Text style={styles.text}>{message}</Text>
      <Pressable onPress={onRetry} accessibilityRole="button" hitSlop={10}>
        <Text style={styles.retry}>Refresh</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderRadius: Radius.sm,
    backgroundColor: Palette.bgBrandSubtle,
  },
  text: { ...Typography.caption12Medium, flex: 1, color: Palette.textMaroon },
  retry: { ...Typography.caption12Bold, color: Palette.textBrand },
});
