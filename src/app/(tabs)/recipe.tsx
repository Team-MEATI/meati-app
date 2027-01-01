import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FridgeError } from '@/components/fridge/fridge-error';
import { IngredientArt } from '@/components/fridge/ingredient-art';
import { FilterChip, FilterStrip, RecipeRow, StripItem, ToolArt } from '@/components/recipe/recipe-parts';
import { Button } from '@/components/ui';
import { FontFamily, Palette, Typography } from '@/constants/theme';
import { useFridge } from '@/lib/fridge-store';
import {
  FILTER_INGREDIENTS,
  findRecipes,
  loadRecipes,
  nameKey,
  type FridgeSort,
  type RecipeCut,
  type RecipeFilter,
  type RecipeListItem,
  type ToolKey,
} from '@/lib/recipe-catalog';
import type { Difficulty } from '@/lib/recipes-api';

/**
 * 레시피 탭
 * - RC-01 Default (Figma 33:8698): 검색 · 부위 · 난이도 · 조리도구 · 재료로 거르는 레시피 목록
 * - RC-02 Selected (33:9043): 조리도구·재료를 고르면 그림 외곽선이 주황으로 바뀐다
 * - 냉장고의 "See N Recipes" 로 들어오면 고른 재료(ingredients)가 선택된 상태로 시작한다
 */

const CUTS: RecipeCut[] = ['Ribeye', 'Tenderloin', 'Mince', 'Lamb'];
const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const TOOLS: { key: ToolKey; label: string }[] = [
  { key: 'fryingPan', label: 'Frying pan' },
  { key: 'castIron', label: 'Cast iron skillet' },
  { key: 'grillPan', label: 'Grill pan' },
  { key: 'oven', label: 'Oven' },
  { key: 'airFryer', label: 'Air fryer' },
  { key: 'bbqGrill', label: 'BBQ grill' },
  { key: 'saucepan', label: 'Saucepan' },
];

const icons = {
  alarm: require('../../../assets/images/home/icon-alarm.svg'),
  profile: require('../../../assets/images/home/icon-profile.svg'),
  search: require('../../../assets/images/fridge/icon-search.svg'),
  sliders: require('../../../assets/images/recipe/icon-sliders.svg'),
};

const NO_FILTER: RecipeFilter = { query: '', cut: null, difficulty: null, tools: [], ingredients: [] };

const H_PADDING = 20;
// 하단 탭 바(알약 64 + 스캔 버튼 돌출 19.64) 위로 마지막 내용이 올라오도록 남기는 여백
const TAB_BAR_SPACE = 100;

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export default function RecipeScreen() {
  const insets = useSafeAreaInsets();
  const { items } = useFridge();
  const params = useLocalSearchParams<{ ingredients?: string; at?: string }>();

  /** 아직 불러오는 중이면 null */
  const [all, setAll] = useState<RecipeListItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(
    () =>
      loadRecipes().then(setAll, () => {
        setFailed(true);
      }),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);
  const retry = () => {
    setFailed(false);
    load();
  };

  const [filter, setFilter] = useState(NO_FILTER);
  const [sort, setSort] = useState<FridgeSort>('high');
  /** 냉장고에서 골라 온 재료 중 기본 7개에 없는 것. 고른 게 바로 보이도록 재료 줄 맨 앞에 둔다 */
  const [extras, setExtras] = useState<string[]>([]);
  const [appliedRequest, setAppliedRequest] = useState('');

  // 냉장고에서 새로 넘어올 때마다 이전 필터를 비우고 넘어온 재료만 고른다
  const request = params.ingredients ? `${params.at ?? ''}|${params.ingredients}` : '';
  if (request && request !== appliedRequest) {
    const names = (params.ingredients ?? '').split(',').filter((n) => n.trim());
    setAppliedRequest(request);
    setFilter({ ...NO_FILTER, ingredients: names.map(nameKey) });
    setExtras(names.filter((n) => !FILTER_INGREDIENTS.some((it) => nameKey(it.name) === nameKey(n))));
  }

  const update = (next: Partial<RecipeFilter>) => setFilter((f) => ({ ...f, ...next }));

  const stripIngredients = useMemo(
    () => [
      ...extras.map((name) => ({ name, art: items.find((it) => nameKey(it.name) === nameKey(name))?.art })),
      ...FILTER_INGREDIENTS,
    ],
    [extras, items],
  );
  const recipes = useMemo(
    () =>
      findRecipes(
        all ?? [],
        filter,
        items.map((it) => it.name),
        sort,
      ),
    [all, filter, items, sort],
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 11,
          paddingBottom: TAB_BAR_SPACE + Math.max(insets.bottom, 12),
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Recipes</Text>
          <View style={styles.headerIcons}>
            <Pressable
              onPress={() => router.push('/notifications')}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 3 }}
            >
              <Image source={icons.alarm} style={styles.alarm} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/profile')}
              accessibilityRole="button"
              accessibilityLabel="Profile"
              hitSlop={{ top: 12, bottom: 12, left: 3, right: 12 }}
              style={styles.profileBox}
            >
              <Image source={icons.profile} style={styles.profile} />
            </Pressable>
          </View>
        </View>

        <View style={styles.search}>
          <Image source={icons.search} style={styles.searchIcon} />
          <TextInput
            value={filter.query}
            onChangeText={(query) => update({ query })}
            placeholder="Search ingredients to add"
            placeholderTextColor="rgba(161,165,172,0.71)"
            accessibilityLabel="Search recipes by name or ingredient"
            autoCorrect={false}
            returnKeyType="search"
            clearButtonMode="while-editing"
            style={styles.searchInput}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={styles.cutScroll}
          contentContainerStyle={styles.cuts}
        >
          <FilterChip label="All" selected={!filter.cut} onPress={() => update({ cut: null })} />
          {CUTS.map((cut) => (
            <FilterChip key={cut} label={cut} selected={filter.cut === cut} onPress={() => update({ cut })} />
          ))}
        </ScrollView>

        <View style={styles.secondRow}>
          {/* 좁은 폰에서는 정렬 버튼 자리를 남기고 칩만 가로로 밀린다 */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={styles.difficultyScroll}
            contentContainerStyle={styles.difficulties}
          >
            {/* 다시 누르면 풀린다 */}
            {DIFFICULTIES.map((d) => (
              <FilterChip
                key={d}
                label={d}
                selected={filter.difficulty === d}
                onPress={() => update({ difficulty: filter.difficulty === d ? null : d })}
              />
            ))}
          </ScrollView>
          <Pressable
            onPress={() => setSort((s) => (s === 'high' ? 'low' : 'high'))}
            accessibilityRole="button"
            accessibilityLabel={`Sort by fridge match, ${sort === 'high' ? 'highest' : 'lowest'} first`}
            hitSlop={10}
            style={({ pressed }) => [styles.sort, pressed && styles.pressed]}
          >
            <Image source={icons.sliders} style={styles.sortIcon} />
            <Text style={styles.sortText}>Fridge Match {sort === 'high' ? 'High' : 'Low'}</Text>
          </Pressable>
        </View>

        <View style={styles.strips}>
          <FilterStrip gap={11.369}>
            {TOOLS.map(({ key, label }) => {
              const on = filter.tools.includes(key);
              return (
                <StripItem key={key} label={label} selected={on} onPress={() => update({ tools: toggle(filter.tools, key) })}>
                  <ToolArt tool={key} selected={on} />
                </StripItem>
              );
            })}
          </FilterStrip>
          <FilterStrip gap={8}>
            {stripIngredients.map(({ name, art }) => {
              const key = nameKey(name);
              const on = filter.ingredients.includes(key);
              return (
                <StripItem
                  key={key}
                  label={name}
                  selected={on}
                  onPress={() => update({ ingredients: toggle(filter.ingredients, key) })}
                >
                  <IngredientArt art={art} name={name} size={41.02} selected={on} />
                </StripItem>
              );
            })}
          </FilterStrip>
        </View>

        <View style={styles.list}>
          {recipes.map((r) => (
            <RecipeRow
              key={r.id}
              recipe={r}
              onPress={() => router.push({ pathname: '/recipes/[id]', params: { id: r.id } })}
            />
          ))}
          {/* 시안에 없는 상태: 불러오는 중 · 실패 · 조건에 맞는 레시피가 없을 때 */}
          {!all && !failed && <ActivityIndicator color={Palette.bgBrand} style={styles.loading} />}
          {failed && <FridgeError message="Couldn't load recipes." onRetry={retry} />}
          {all && recipes.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No recipes found</Text>
              <Text style={styles.emptyText}>Try changing or clearing your filters.</Text>
              <Button label="Clear filters" size="small" onPress={() => setFilter(NO_FILTER)} style={styles.emptyBtn} />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // 폰이 다크 모드여도 시안처럼 밝은 배경
  screen: { flex: 1, backgroundColor: '#FEFEFE' },
  pressed: { opacity: 0.85 },

  header: {
    height: 30,
    marginLeft: H_PADDING,
    marginRight: 21,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontFamily: FontFamily.suite, fontWeight: '700', fontSize: 24, lineHeight: 30, color: '#000000' },
  // 시안: 아이콘이 제목 가운데보다 5 아래
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 7.5, marginTop: 10 },
  alarm: { width: 20, height: 20 },
  profileBox: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  profile: { width: 16.67, height: 16.67 },

  search: {
    height: 49,
    marginTop: 23,
    marginHorizontal: H_PADDING,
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
  searchInput: {
    flex: 1,
    alignSelf: 'stretch',
    padding: 0,
    // 웹 기본 포커스 테두리 제거 (브라우저 기본값 auto 는 두께 0 을 무시해서 solid 로 바꾼다)
    outlineStyle: 'solid',
    outlineWidth: 0,
    fontFamily: FontFamily.regular,
    fontSize: 15,
    letterSpacing: -0.15,
    color: Palette.textPrimary,
  },

  cutScroll: { marginTop: 15.5, flexGrow: 0 },
  cuts: { gap: 8, paddingHorizontal: 22 },
  secondRow: {
    marginTop: 11,
    marginLeft: H_PADDING,
    marginRight: 21,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  difficultyScroll: { flexGrow: 0, flexShrink: 1 },
  difficulties: { flexDirection: 'row', gap: 8 },
  sort: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortIcon: { width: 14, height: 14 },
  sortText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    lineHeight: 14.4,
    letterSpacing: -0.06,
    color: Palette.textBrand,
    textDecorationLine: 'underline',
  },

  strips: { marginTop: 15, marginHorizontal: H_PADDING, gap: 11 },
  list: { marginTop: 15, marginHorizontal: H_PADDING, gap: 12 },

  loading: { paddingVertical: 48 },
  empty: { alignItems: 'center', gap: 6, paddingVertical: 48 },
  emptyTitle: { ...Typography.heading16Bold, color: Palette.textPrimary },
  emptyText: { ...Typography.body13Regular, color: Palette.textSecondary },
  emptyBtn: { alignSelf: 'center', marginTop: 10 },
});
