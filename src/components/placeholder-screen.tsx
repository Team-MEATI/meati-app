import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text } from 'react-native';

import { FontFamily } from '@/constants/theme';
import { DEMO_MODE } from '@/lib/demo';

type Props = {
  /** 화면에 그대로 보여줄 이름 (예: 'HM-01 홈') */
  title: string;
};

/**
 * 아직 구현하지 않은 화면 자리. 흰 배경 가운데에 화면 이름만 보여준다.
 * 실제 화면을 만들면 이 컴포넌트를 교체한다.
 * 시연 모드에서는 글자를 길게 누르면 시연 패널(/demo)이 열린다.
 */
export function PlaceholderScreen({ title }: Props) {
  return (
    <Pressable
      style={styles.container}
      onLongPress={DEMO_MODE ? () => router.push('/demo') : undefined}
      delayLongPress={600}
      accessible={false}
    >
      <StatusBar style="dark" />
      <Text style={styles.title}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 폰이 다크 모드여도 항상 흰 배경 + 검정 글씨
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  title: { fontSize: 20, fontFamily: FontFamily.bold, color: '#000000' },
});
