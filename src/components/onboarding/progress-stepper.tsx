import { StyleSheet, View } from 'react-native';

import { Palette } from '@/constants/theme';

// Figma: DS / Progress Stepper — 취향 설문(OB-04~06) 상단 3단계 진행 바
type Props = {
  /** 현재 단계 (1~3) */
  step: 1 | 2 | 3;
  total?: number;
};

export function ProgressStepper({ step, total = 3 }: Props) {
  return (
    <View
      style={styles.row}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: total, now: step }}
    >
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.segment, i < step && styles.active]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 9, height: 2 },
  segment: { flex: 1, height: 2, borderRadius: 3, backgroundColor: Palette.bgMuted },
  active: { backgroundColor: Palette.bgBrand },
});
