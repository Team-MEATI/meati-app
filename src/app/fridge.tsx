import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClearFridgeModal } from '@/components/fridge/fridge-dialog';
import { FridgeError } from '@/components/fridge/fridge-error';
import { IngredientArt } from '@/components/fridge/ingredient-art';
import { openRecipes, useCustomIngredientFlow } from '@/components/fridge/use-custom-ingredient-flow';
import { FontFamily, Palette } from '@/constants/theme';
import { fridge, useFridge, type FridgeCategory } from '@/lib/fridge-store';

/**
 * My Fridge — 홈의 냉장고 카드 / Add ingredients 버튼으로 진입
 * - FR-01 Default (Figma 28:2357): 그리드는 내 냉장고에 이미 넣은 재료. 카테고리로 거른다.
 * - FR-02 Selected (28:2815): 재료를 누르면 선택 → 선택 칩 + 하단 "See N Recipes"
 * - Deselect All: 냉장고는 그대로 두고 선택만 모두 푼다
 * - 휴지통 버튼 → FR-03 Clear Modal (28:3050): 고른 재료를 냉장고에서 지운다. 고른 재료가 없으면 눌리지 않는다
 * - 검색창을 누르면 검색 화면(FR-04/05, /fridge-search)으로 바뀐다
 * - + 버튼 → FR-06 Custom Sheet → FR-07 Added Modal
 */

type Category = 'All' | FridgeCategory;
const CATEGORIES: Category[] = ['All', 'Veggies', 'Sauces', 'Herbs', 'Dairy'];

const icons = {
  back: require('../../assets/images/ui/icon-arrow-left.svg'),
  plus: require('../../assets/images/fridge/icon-plus.svg'),
  search: require('../../assets/images/fridge/icon-search.svg'),
  trash: require('../../assets/images/fridge/icon-trash.svg'),
  chipCancel: require('../../assets/images/fridge/icon-cancel-chip.svg'),
  check: require('../../assets/images/ui/icon-check.svg'),
};

const H_PADDING = 20;
const TILE_HEIGHT = 94.5;

export default function FridgeScreen() {
  const insets = useSafeAreaInsets();
  const { loaded, items, selected, error } = useFridge();
  const [category, setCategory] = useState<Category>('All');
  const [clearOpen, setClearOpen] = useState(false);

  // 화면에 들어올 때마다 서버 값으로 맞춘다 (다른 기기에서 바꾼 것 반영)
  useFocusEffect(
    useCallback(() => {
      fridge.refresh();
    }, []),
  );

  const goSearch = () => router.push('/fridge-search');
  const flow = useCustomIngredientFlow({ onAddMore: goSearch });

  const visible = useMemo(
    () => (category === 'All' ? items : items.filter((it) => it.category === category)),
    [items, category],
  );
  // 고른 순서대로 칩을 보여준다
  const selectedItems = useMemo(
    () => selected.map((id) => items.find((it) => it.id === id)).filter((it) => !!it),
    [items, selected],
  );
  const hasSelection = selectedItems.length > 0;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      {/* TopBar */}
      <View style={styles.topBar}>
        <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={12}>
          <Image source={icons.back} style={styles.backIcon} />
        </Pressable>
        <Text style={styles.topTitle}>My Fridge</Text>
        <Pressable
          onPress={() => flow.open()}
          accessibilityRole="button"
          accessibilityLabel="Add custom ingredient"
          style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
        >
          <Image source={icons.plus} style={styles.addIcon} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          // 하단 버튼이 떠 있으면 그 높이만큼 더 비워 마지막 줄이 가려지지 않게 한다
          { paddingBottom: Math.max(insets.bottom, 16) + 16 + (hasSelection ? 49 + 20 : 0) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* SearchBar: 누르면 검색 화면으로 */}
        <Pressable
          onPress={goSearch}
          accessibilityRole="search"
          accessibilityLabel="Search ingredients to add"
          style={styles.search}
        >
          <Image source={icons.search} tintColor="#A1A5AC" style={styles.searchIcon} />
          <Text style={styles.searchPlaceholder}>Search ingredients to add</Text>
        </Pressable>

        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipScroll}
          contentContainerStyle={styles.chips}
        >
          {CATEGORIES.map((c) => {
            const on = c === category;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                accessibilityRole="tab"
                aria-selected={on}
                style={[styles.chip, on ? styles.chipOn : styles.chipOff]}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{c}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* In Your Fridge */}
        <View style={styles.section}>
          <View style={[styles.label, hasSelection && styles.labelSelected]}>
            <Text style={[styles.labelText, hasSelection && styles.labelTextSelected]}>
              {hasSelection ? 'Selected' : 'Selecting Ingredients'}
            </Text>
            <View style={styles.sticker}>
              <Text style={styles.stickerText}>{selectedItems.length}</Text>
            </View>
            {/* 선택만 모두 푼다 (냉장고 재료는 그대로) */}
            {hasSelection && (
              <Pressable
                onPress={fridge.clearSelected}
                accessibilityRole="button"
                hitSlop={10}
                style={styles.deselect}
              >
                <Text style={styles.deselectText}>Deselect All</Text>
              </Pressable>
            )}
          </View>
          {/* 고른 재료를 냉장고에서 지운다 (확인 모달을 거친다) */}
          <Pressable
            onPress={() => setClearOpen(true)}
            disabled={!hasSelection}
            accessibilityRole="button"
            accessibilityLabel="Remove selected ingredients from fridge"
            hitSlop={8}
            style={({ pressed }) => [styles.trash, pressed && styles.pressed]}
          >
            <Image source={icons.trash} style={styles.trashIcon} />
          </Pressable>
        </View>

        {/* FR-02 고른 재료 칩: 누르면 선택에서 뺀다 */}
        {hasSelection && (
          <View style={styles.selectedRow}>
            {selectedItems.map((it) => (
              <Pressable
                key={it.id}
                onPress={() => fridge.toggleSelected(it.id)}
                accessibilityRole="button"
                accessibilityLabel={`Unselect ${it.name}`}
                style={({ pressed }) => [styles.selectedChip, pressed && styles.pressed]}
              >
                <IngredientArt art={it.art} name={it.name} size={20} />
                <Text style={styles.selectedChipText}>{it.name}</Text>
                <Image source={icons.chipCancel} style={styles.chipCancel} />
              </Pressable>
            ))}
          </View>
        )}

        {!!error && <FridgeError message={error} onRetry={fridge.refresh} style={styles.error} />}
        {!loaded && <ActivityIndicator color={Palette.bgBrand} style={styles.notice} />}
        {loaded && !error && visible.length === 0 && (
          <Text style={[styles.notice, styles.emptyText]}>
            {items.length === 0 ? 'Your fridge is empty.\nSearch or tap + to add ingredients.' : 'No ingredients here yet.'}
          </Text>
        )}

        <View style={[styles.grid, hasSelection && styles.gridSelected]}>
          {visible.map((it) => {
            const on = selected.includes(it.id);
            return (
              <Pressable
                key={it.id}
                onPress={() => fridge.toggleSelected(it.id)}
                accessibilityRole="checkbox"
                accessibilityLabel={it.name}
                aria-checked={on}
                style={({ pressed }) => [styles.tile, on && styles.tileOn, pressed && styles.pressed]}
              >
                <IngredientArt art={it.art} name={it.name} size={41.02} />
                <Text style={styles.tileText} numberOfLines={1}>
                  {it.name}
                </Text>
                {on && (
                  <View style={styles.check}>
                    <Image source={icons.check} tintColor="#FFFFFF" style={styles.checkIcon} />
                  </View>
                )}
              </Pressable>
            );
          })}
          {/* 마지막 줄이 3칸을 다 채우지 못하면 빈 칸으로 폭을 맞춘다 */}
          {Array.from({ length: (3 - (visible.length % 3)) % 3 }, (_, i) => (
            <View key={`gap-${i}`} style={styles.tileGhost} />
          ))}
        </View>
      </ScrollView>

      {/* FR-02 레시피 보기 버튼: 재료를 1개 이상 고르면 나타난다 */}
      {hasSelection && (
        <Pressable
          onPress={() => openRecipes(selectedItems.map((it) => it.name))}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.cta,
            { bottom: Math.max(insets.bottom, 34) + 10 },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.ctaText}>
            See {selectedItems.length} Recipe{selectedItems.length === 1 ? '' : 's'}
          </Text>
        </Pressable>
      )}

      <ClearFridgeModal
        visible={clearOpen}
        items={selectedItems}
        onClear={() => {
          fridge.removeSelected();
          setClearOpen(false);
        }}
        onClose={() => setClearOpen(false)}
      />

      {flow.element}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEFEFE' },
  pressed: { opacity: 0.85 },

  topBar: {
    height: 44,
    marginHorizontal: H_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // 원본 SVG 가 오른쪽을 향해 있어 좌우 반전 (시안: rotate 180 + scaleY -1)
  backIcon: { width: 18, height: 18, transform: [{ scaleX: -1 }] },
  topTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 17,
    lineHeight: 21.76,
    letterSpacing: -0.26,
    color: Palette.textPrimary,
  },
  addBtn: {
    width: 35,
    height: 35,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgBrand,
  },
  addIcon: { width: 21.17, height: 21.17 },

  content: { paddingHorizontal: H_PADDING, paddingTop: 20 },

  search: {
    height: 49,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 18,
    paddingRight: 8,
    borderRadius: 26,
    borderWidth: 0.5,
    borderColor: '#E2E2E2',
    backgroundColor: Palette.bgCanvas,
  },
  searchIcon: { width: 20, height: 20 },
  searchPlaceholder: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.15,
    color: 'rgba(161,165,172,0.71)',
  },

  chipScroll: { marginTop: 15.5, marginHorizontal: -H_PADDING, flexGrow: 0 },
  chips: { gap: 8, paddingHorizontal: H_PADDING },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  chipOn: { backgroundColor: Palette.bgBrand },
  chipOff: { backgroundColor: Palette.bgCanvas, borderWidth: 0.5, borderColor: '#EAE0D5' },
  chipText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 15.6,
    letterSpacing: -0.065,
    color: Palette.textPrimary,
  },
  chipTextOn: { color: Palette.textOnBrand },

  // 휴지통은 선택 여부와 상관없이 칩 아래 13 에 고정하고, 라벨만 선택 시 21 내려간다
  section: { marginTop: 13, minHeight: 27 },
  // 기본: 칩 아래 16.5 / 선택: 37.5 (시안 240 → 261)
  label: { paddingTop: 3.5, flexDirection: 'row', alignItems: 'center', gap: 6 },
  labelSelected: { paddingTop: 24.5 },
  labelText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 17.92,
    letterSpacing: -0.21,
    color: '#513636',
    textDecorationLine: 'underline',
  },
  labelTextSelected: { color: Palette.textPrimary, textDecorationLine: 'none' },
  sticker: {
    width: 20,
    height: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgBrand,
  },
  stickerText: { fontFamily: FontFamily.semiBold, fontSize: 11, lineHeight: 13.2, color: Palette.textOnBrand },
  deselect: { marginLeft: 12 },
  deselectText: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    lineHeight: 12,
    color: Palette.textBrand,
    textDecorationLine: 'underline',
  },
  trash: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 27,
    height: 27,
    borderRadius: 13.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgBrand,
  },
  trashIcon: { width: 18, height: 18 },

  selectedRow: { marginTop: 17, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  selectedChip: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 8.5,
    paddingRight: 10,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#FFDFD1',
    backgroundColor: '#FDEBDF',
  },
  selectedChipText: {
    fontFamily: FontFamily.suite,
    fontSize: 13,
    lineHeight: 16,
    color: Palette.textPrimary,
  },
  chipCancel: { width: 14, height: 14 },

  error: { marginTop: 18.5 },
  notice: { marginTop: 60 },
  emptyText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: Palette.textSecondary,
  },

  // 기본: 라벨 아래 22 = 휴지통 아래 18.5 (시안 280) / 선택: 칩 아래 11 (시안 343)
  grid: { marginTop: 18.5, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridSelected: { marginTop: 11 },
  tile: {
    // 3열: (100% - 간격 2개) / 3
    flexBasis: '30%',
    flexGrow: 1,
    height: TILE_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6.15,
    borderRadius: 20.51,
    borderWidth: 0.513,
    borderColor: '#F0F0F0',
    backgroundColor: Palette.bgCanvas,
    overflow: 'hidden',
  },
  tileOn: { backgroundColor: '#FFEBE2', borderColor: '#FFEBE2' },
  tileGhost: { flexBasis: '30%', flexGrow: 1 },
  tileText: {
    fontFamily: FontFamily.suite,
    fontWeight: '600',
    fontSize: 12.31,
    lineHeight: 14.77,
    letterSpacing: -0.06,
    color: Palette.textPrimary,
  },
  // 선택 표시: 타일 오른쪽 위 주황 동그라미 (시안 x89 y10 · 14.47)
  check: {
    position: 'absolute',
    top: 10.02,
    right: 10.53,
    width: 14.47,
    height: 14.47,
    borderRadius: 7.23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgBrand,
  },
  checkIcon: { width: 8.68, height: 8.68 },

  cta: {
    position: 'absolute',
    left: 24,
    right: 24,
    height: 49,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgBrand,
  },
  ctaText: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    lineHeight: 21.6,
    letterSpacing: -0.16,
    color: Palette.textOnBrand,
  },
});
