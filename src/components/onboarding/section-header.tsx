import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Palette, Typography } from '@/constants/theme';

// Figma: DS / Section Header — 섹션 제목 + 오른쪽 작은 밑줄 액션 (See all / Pick all)
type Props = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionHeader({ title, actionLabel, onAction }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {!!actionLabel && (
        <Pressable onPress={onAction} disabled={!onAction} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { ...Typography.heading18Bold, color: Palette.textPrimary },
  // 시안 색 #A89A8E (brown300) 은 의미 토큰이 없어 값으로 둔다
  action: { ...Typography.caption11Medium, color: '#A89A8E', textDecorationLine: 'underline' },
});
