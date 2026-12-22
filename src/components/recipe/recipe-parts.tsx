import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FontFamily, Palette } from '@/constants/theme';
import type { RecipeListItem, ToolKey } from '@/lib/recipe-catalog';

// Figma: RC-01_Recipe_Home_Default (33:8698) · RC-02_Recipe_Home_Selected (33:9043)

const icons = {
  clock: require('../../../assets/images/recipe/icon-clock.svg'),
  flame: require('../../../assets/images/recipe/icon-flame.svg'),
  chevron: require('../../../assets/images/recipe/icon-chevron.svg'),
};

/* ----------------------------------------------------------------------------------------------- */
/* FilterChip — 부위·난이도 칩                                                                       */
/* ----------------------------------------------------------------------------------------------- */

export function FilterChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      aria-selected={selected}
      style={({ pressed }) => [styles.chip, selected && styles.chipOn, pressed && styles.pressed]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* FilterStrip — 조리도구·재료 그림이 한 줄로 놓이는 둥근 상자. 넘치면 가로로 밀어서 본다               */
/* ----------------------------------------------------------------------------------------------- */

export function FilterStrip({ gap, children }: { gap: number; children: ReactNode }) {
  return (
    <View style={styles.strip}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.stripContent, { gap }]}
      >
        {children}
      </ScrollView>
    </View>
  );
}

export function StripItem({
  label,
  selected,
  onPress,
  children,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      aria-checked={selected}
      hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {children}
    </Pressable>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* ToolArt — 조리도구 그림                                                                           */
/* ----------------------------------------------------------------------------------------------- */

const TOOL_SIZE = 37.898;

/** width·height: SVG 원본 크기, left: 외곽선·그림자가 박스 왼쪽으로 넘치는 만큼 */
const TOOL_ART: Record<ToolKey, { off: number; on: number; width: number; height: number; left: number }> = {
  fryingPan: {
    off: require('../../../assets/images/recipe/tool-frying-pan.svg'),
    on: require('../../../assets/images/recipe/tool-frying-pan-on.svg'),
    width: 42.672,
    height: 37.898,
    left: -1.9,
  },
  castIron: {
    off: require('../../../assets/images/recipe/tool-cast-iron.svg'),
    on: require('../../../assets/images/recipe/tool-cast-iron-on.svg'),
    width: 45.515,
    height: 37.898,
    left: -4.165,
  },
  grillPan: {
    off: require('../../../assets/images/recipe/tool-grill-pan.svg'),
    on: require('../../../assets/images/recipe/tool-grill-pan-on.svg'),
    width: 41.723,
    height: 37.898,
    left: -0.436,
  },
  oven: {
    off: require('../../../assets/images/recipe/tool-oven.svg'),
    on: require('../../../assets/images/recipe/tool-oven-on.svg'),
    width: 37.898,
    height: 40.22,
    left: 0,
  },
  airFryer: {
    off: require('../../../assets/images/recipe/tool-air-fryer.svg'),
    on: require('../../../assets/images/recipe/tool-air-fryer-on.svg'),
    width: 37.898,
    height: 40.168,
    left: 0,
  },
  bbqGrill: {
    off: require('../../../assets/images/recipe/tool-bbq-grill.svg'),
    on: require('../../../assets/images/recipe/tool-bbq-grill-on.svg'),
    width: 41.013,
    height: 40.997,
    left: -1.235,
  },
  saucepan: {
    off: require('../../../assets/images/recipe/tool-saucepan.svg'),
    on: require('../../../assets/images/recipe/tool-saucepan-on.svg'),
    width: 42.908,
    height: 40.048,
    left: -2.501,
  },
};

export function ToolArt({ tool, selected }: { tool: ToolKey; selected: boolean }) {
  const { off, on, width, height, left } = TOOL_ART[tool];
  return (
    <View style={styles.tool}>
      <Image source={selected ? on : off} contentFit="fill" style={{ position: 'absolute', top: 0, left, width, height }} />
    </View>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* RecipeRow — 레시피 한 줄 카드                                                                     */
/* ----------------------------------------------------------------------------------------------- */

export function RecipeRow({ recipe, onPress }: { recipe: RecipeListItem; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${recipe.title}, ${recipe.cookingTime} min, ${recipe.difficulty}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.dish}>
        <Image source={recipe.image} contentFit="cover" style={[styles.dishImage, recipe.imageBox]} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {recipe.title}
        </Text>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Image source={icons.clock} style={styles.metaIcon} />
            <Text style={styles.metaText}>{recipe.cookingTime} min</Text>
          </View>
          <View style={styles.metaItem}>
            <Image source={icons.flame} style={styles.metaIcon} />
            <Text style={styles.metaText}>{recipe.difficulty}</Text>
          </View>
        </View>
      </View>
      <Image source={icons.chevron} style={styles.chevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.85 },

  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    // 선택/해제 때 크기가 흔들리지 않도록 테두리는 항상 둔다
    borderWidth: 0.5,
    borderColor: '#EAE0D5',
    backgroundColor: Palette.bgCanvas,
  },
  chipOn: { backgroundColor: Palette.bgBrand, borderColor: Palette.bgBrand },
  chipText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 15.6,
    letterSpacing: -0.065,
    color: Palette.textPrimary,
  },
  chipTextOn: { color: Palette.textOnBrand },

  strip: {
    height: 57,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#F2F2F2',
    backgroundColor: 'rgba(249,249,249,0.52)',
    overflow: 'hidden',
  },
  // 시안의 재료 7개(339.4)가 402 폭에서 스크롤 없이 들어가도록 오른쪽 여백은 7
  stripContent: { alignItems: 'center', paddingLeft: 14, paddingRight: 7 },
  tool: { width: TOOL_SIZE, height: TOOL_SIZE },

  row: {
    height: 91,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingLeft: 10,
    paddingRight: 14,
    borderRadius: 28,
    borderWidth: 0.5,
    borderColor: '#EBEBEB',
    backgroundColor: Palette.bgCanvas,
    overflow: 'hidden',
  },
  dish: { width: 75, height: 75, borderRadius: 17.93, overflow: 'hidden' },
  dishImage: { position: 'absolute' },
  rowText: { flex: 1, padding: 4 },
  rowTitle: {
    height: 29,
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 17,
    lineHeight: 21.76,
    letterSpacing: -0.255,
    color: Palette.textPrimary,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaIcon: { width: 13, height: 13 },
  metaText: {
    fontFamily: FontFamily.suite,
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 14.4,
    color: Palette.textSecondary,
  },
  chevron: { width: 12.923, height: 21 },
});
