import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { AuthColors } from '@/constants/auth-theme';
import { FontFamily } from '@/constants/theme';

// 임시 Home. 실제 Home 시안(이슈 #7) 구현 시 교체한다.
// 폰이 다크 모드여도 항상 밝은 배경으로 보이도록 색을 직접 지정한다.
export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Text style={styles.title}>홈</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AuthColors.white,
  },
  title: { fontSize: 20, fontFamily: FontFamily.bold, color: AuthColors.ink },
});
