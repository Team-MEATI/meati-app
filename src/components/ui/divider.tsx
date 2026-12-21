import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Palette, Spacing, Typography } from '@/constants/theme';

// Figma: DS / Divider — 가운데 라벨이 있는 구분선 (or Continue with)
type Props = {
  label?: string;
  style?: StyleProp<ViewStyle>;
};

export function Divider({ label, style }: Props) {
  return (
    <View style={[styles.row, style]}>
      <View style={styles.line} />
      {!!label && <Text style={styles.label}>{label}</Text>}
      {!!label && <View style={styles.line} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, alignSelf: 'stretch' },
  line: { flex: 1, height: 1, backgroundColor: Palette.borderDivider },
  label: { ...Typography.caption11Medium, color: Palette.textDivider },
});
