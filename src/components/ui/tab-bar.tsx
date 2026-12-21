import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Palette, Radius, Typography } from '@/constants/theme';

import { Icon, type IconName } from './icon';

// Figma: DS / Tab Item · nav — 짙은 갈색 알약 위에 탭 4개, 가운데에 떠 있는 주황 스캔 버튼
const SCAN_GLYPH = require('../../../assets/images/ui/icon-scan.svg');

/* ----------------------------------------------------------------------------------------------- */
/* TabItem — 탭 하나 (아이콘 + 라벨)                                                                 */
/* ----------------------------------------------------------------------------------------------- */

type TabItemProps = {
  label: string;
  icon: IconName;
  active?: boolean;
  onPress?: () => void;
};

export function TabItem({ label, icon, active = false, onPress }: TabItemProps) {
  const color = active ? Palette.textBrandStrong : Palette.iconInactive;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={label}
      aria-selected={active}
      hitSlop={6}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
    >
      <Icon name={icon} size={24} color={color} />
      <Text style={[active ? styles.labelActive : styles.label, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* TabBar — 하단 내비게이션                                                                          */
/* ----------------------------------------------------------------------------------------------- */

export type TabKey = 'home' | 'recipe' | 'community' | 'map';

export const TABS: { key: TabKey; label: string; icon: IconName }[] = [
  { key: 'home', label: 'Home', icon: 'tab-home' },
  { key: 'recipe', label: 'Recipe', icon: 'tab-recipe' },
  { key: 'community', label: 'Community', icon: 'tab-community' },
  { key: 'map', label: 'Map', icon: 'tab-map' },
];

type TabBarProps = {
  activeTab: TabKey;
  onTabPress: (key: TabKey) => void;
  onScanPress: () => void;
  style?: StyleProp<ViewStyle>;
};

const PILL_HEIGHT = 64;
const SCAN_SIZE = 63;
const SCAN_OVERLAP = 19.64; // 스캔 버튼이 알약 위로 튀어나온 높이

export function TabBar({ activeTab, onTabPress, onScanPress, style }: TabBarProps) {
  const [left, right] = [TABS.slice(0, 2), TABS.slice(2)];
  const renderTab = (t: (typeof TABS)[number]) => (
    <TabItem key={t.key} label={t.label} icon={t.icon} active={t.key === activeTab} onPress={() => onTabPress(t.key)} />
  );

  return (
    <View style={[styles.root, style]} accessibilityRole="tablist">
      <View style={styles.pill}>
        {left.map(renderTab)}
        {/* 스캔 버튼 자리 */}
        <View style={styles.scanSlot} />
        {right.map(renderTab)}
      </View>

      <Pressable
        onPress={onScanPress}
        accessibilityRole="button"
        accessibilityLabel="Scan"
        style={({ pressed }) => [styles.scan, pressed && styles.pressed]}
      >
        <Image source={SCAN_GLYPH} contentFit="contain" style={styles.scanGlyph} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingTop: SCAN_OVERLAP, alignSelf: 'stretch' },
  pill: {
    height: PILL_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderRadius: PILL_HEIGHT / 2,
    backgroundColor: Palette.bgNav,
  },
  item: { width: 56, alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: Typography.label10Medium,
  labelActive: Typography.label10Bold,
  scanSlot: { width: 64, height: 40 },
  scan: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: SCAN_SIZE,
    height: SCAN_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.full,
    borderWidth: 3.1,
    borderColor: Palette.bgNav,
    backgroundColor: Palette.bgBrandStrong,
  },
  scanGlyph: { width: 28.95, height: 28.95 },
  pressed: { opacity: 0.85 },
});
