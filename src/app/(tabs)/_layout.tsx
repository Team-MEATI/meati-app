import { router } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabBar, type TabKey } from '@/components/ui';

/**
 * 하단 탭 네비게이션 (이슈 #27)
 * 홈 · 레시피 · [가운데 스캔] · 커뮤니티 · 맵
 *
 * - 탭 4개는 이 폴더의 home / recipe / community / map 화면으로 전환된다. (URL 은 /home, /recipe ...)
 * - 가운데 스캔 버튼은 탭이 아니라 탭 바 없이 전체 화면으로 뜨는 /scan 을 연다.
 * - 탭 바는 화면 위에 떠 있는 알약 모양이라, 스크롤 화면은 하단에 약 100 + safe area 만큼 여백을 둔다.
 *   (알약 64 + 스캔 버튼 돌출 19.64 + 여유)
 */

// Figma HM-01: 알약(64) + 스캔 버튼 돌출(19.64), 좌우 20
const SIDE_MARGIN = 20;
const MIN_BOTTOM = 12;

const TAB_KEYS: TabKey[] = ['home', 'recipe', 'community', 'map'];

function FloatingTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const activeTab = state.routes[state.index]?.name as TabKey;

  const onTabPress = (key: TabKey) => {
    const route = state.routes.find((r) => r.name === key);
    if (route && key !== activeTab) navigateToTab(route.key);
  };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.barWrap, { bottom: Math.max(insets.bottom, MIN_BOTTOM) }]}
    >
      <TabBar activeTab={activeTab} onTabPress={onTabPress} onScanPress={() => router.push('/scan')} />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <FloatingTabBar {...props} />}>
      {TAB_KEYS.map((key) => (
        <Tabs.Screen key={key} name={key} />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barWrap: { position: 'absolute', left: SIDE_MARGIN, right: SIDE_MARGIN },
});
