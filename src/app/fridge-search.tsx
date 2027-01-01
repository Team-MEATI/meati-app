import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FridgeError } from '@/components/fridge/fridge-error';
import { IngredientArt } from '@/components/fridge/ingredient-art';
import { useCustomIngredientFlow } from '@/components/fridge/use-custom-ingredient-flow';
import { FontFamily, Palette } from '@/constants/theme';
import { fridge, useFridge } from '@/lib/fridge-store';
import { searchIngredients, type CatalogIngredient } from '@/lib/ingredient-catalog';

/**
 * My Fridge 재료 검색 — My Fridge 검색창을 누르면 이 화면으로 바뀐다
 * - FR-04 Search Result (Figma 28:3406): 카탈로그(나중에 마트 API)에서 찾은 재료. Add / Added 로 냉장고에 넣고 뺀다
 * - FR-05 Search Empty (28:3363): 찾는 재료가 없으면 "+ Add as Custom Ingredient"
 *   → FR-06 Custom Sheet(검색어 미리 채움) → FR-07 Added Modal
 */

const icons = {
  back: require('../../assets/images/ui/icon-arrow-left.svg'),
  search: require('../../assets/images/fridge/icon-search.svg'),
  clear: require('../../assets/images/ui/icon-cancel.svg'),
  added: require('../../assets/images/ui/icon-check-bold.svg'),
  add: require('../../assets/images/fridge/icon-plus-orange.svg'),
  empty: require('../../assets/images/fridge/empty-flame.svg'),
};

const H_PADDING = 20;

export default function FridgeSearchScreen() {
  const insets = useSafeAreaInsets();
  const { items, error } = useFridge();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{ q: string; list: CatalogIngredient[] }>({ q: '', list: [] });

  const q = query.trim();

  // 입력이 멈추면 검색한다 (마트 API 로 바뀌어도 요청이 몰리지 않게)
  useEffect(() => {
    if (!q) return;
    let alive = true;
    const t = setTimeout(() => {
      searchIngredients(q).then((list) => {
        if (alive) setResult({ q, list });
      });
    }, 150);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q]);

  const flow = useCustomIngredientFlow({
    // 더 넣기: 검색어를 비우고 다시 입력하게 한다
    onAddMore: () => {
      setQuery('');
      inputRef.current?.focus();
    },
  });

  const inFridge = (it: CatalogIngredient) =>
    items.find((f) => f.id === it.id || f.name.toLowerCase() === it.name.toLowerCase());

  const toggle = (it: CatalogIngredient) => {
    const owned = inFridge(it);
    if (owned) fridge.remove(owned.id);
    else fridge.add({ id: it.id, name: it.name, category: it.category, art: it.art });
  };

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/fridge'));
  // 검색어가 바뀌는 중에는 이전 결과를 보여주지 않는다
  const ready = !!q && result.q === q;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      {/* TopBar */}
      <View style={styles.topBar}>
        <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={12}>
          <Image source={icons.back} style={styles.backIcon} />
        </Pressable>
        <Text style={styles.topTitle}>My Fridge</Text>
        <View style={styles.topSpacer} />
      </View>

      {/* SearchBar */}
      <View style={styles.search}>
        <Image source={icons.search} tintColor="#000000" style={styles.searchIcon} />
        <TextInput
          ref={inputRef}
          value={query}
          onChangeText={setQuery}
          autoFocus
          placeholder="Search ingredients to add"
          placeholderTextColor="rgba(161,165,172,0.71)"
          selectionColor={Palette.bgBrand}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          style={styles.searchInput}
        />
        {!!query && (
          <Pressable
            onPress={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={8}
            style={styles.clearBtn}
          >
            <Image source={icons.clear} tintColor="#818181" style={styles.clearIcon} />
          </Pressable>
        )}
      </View>

      {!!error && <FridgeError message={error} onRetry={fridge.refresh} style={styles.error} />}

      {ready && result.list.length > 0 && (
        <ScrollView
          style={styles.body}
          contentContainerStyle={[styles.resultContent, { paddingBottom: Math.max(insets.bottom, 16) + 16 }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.count}>
            {result.list.length} result{result.list.length === 1 ? '' : 's'} for “{q}”
          </Text>
          <View style={styles.list}>
            {result.list.map((it, i) => {
              const owned = !!inFridge(it);
              const last = i === result.list.length - 1;
              return (
                <View key={it.id}>
                  <View style={styles.row}>
                    <View style={styles.rowArt}>
                      <IngredientArt art={it.art} name={it.name} size={28} />
                    </View>
                    <View style={styles.rowText}>
                      <Highlight name={it.name} query={q} />
                      <Text style={styles.rowCategory}>{it.category}</Text>
                    </View>
                    <Pressable
                      onPress={() => toggle(it)}
                      accessibilityRole="button"
                      accessibilityLabel={owned ? `Remove ${it.name} from fridge` : `Add ${it.name} to fridge`}
                      style={({ pressed }) => [styles.pill, owned ? styles.pillAdded : styles.pillAdd, pressed && styles.pressed]}
                    >
                      {owned ? (
                        <Image source={icons.added} tintColor="#FFFFFF" style={styles.addedIcon} />
                      ) : (
                        <Image source={icons.add} style={styles.addIcon} />
                      )}
                      <Text style={[styles.pillText, owned ? styles.pillTextAdded : styles.pillTextAdd]}>
                        {owned ? 'Added' : 'Add'}
                      </Text>
                    </Pressable>
                  </View>
                  <View style={[styles.divider, last && styles.dividerLast]} />
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      {/* FR-05 검색 결과 없음 */}
      {ready && result.list.length === 0 && (
        <ScrollView style={styles.body} contentContainerStyle={styles.empty} keyboardShouldPersistTaps="handled">
          <Image source={icons.empty} style={styles.emptyArt} />
          <View style={styles.emptyTexts}>
            <Text style={styles.emptyTitle}>No matching ingredient found</Text>
            <Text style={styles.emptyBody}>
              We couldn&apos;t find “{q}”.{'\n'}Add it yourself and we&apos;ll still match recipes.
            </Text>
          </View>
          <Pressable
            onPress={() => flow.open(q)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.emptyBtn, pressed && styles.pressed]}
          >
            <Text style={styles.emptyBtnText}>+ Add as Custom Ingredient</Text>
          </Pressable>
        </ScrollView>
      )}

      {flow.element}
    </View>
  );
}

/** 이름에서 검색어 부분만 주황 SemiBold 로 */
function Highlight({ name, query }: { name: string; query: string }) {
  const at = name.toLowerCase().indexOf(query.toLowerCase());
  if (at < 0) return <Text style={styles.rowName}>{name}</Text>;
  return (
    <Text style={styles.rowName} numberOfLines={1}>
      {name.slice(0, at)}
      <Text style={styles.rowNameHit}>{name.slice(at, at + query.length)}</Text>
      {name.slice(at + query.length)}
    </Text>
  );
}

const styles = StyleSheet.create({
  error: { marginTop: 12, marginHorizontal: H_PADDING },
  screen: { flex: 1, backgroundColor: '#FEFEFE' },
  pressed: { opacity: 0.85 },

  topBar: {
    height: 44,
    marginHorizontal: H_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backIcon: { width: 18, height: 18, transform: [{ scaleX: -1 }] },
  topTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 17,
    lineHeight: 21.76,
    letterSpacing: -0.26,
    color: Palette.textPrimary,
  },
  topSpacer: { width: 18 },

  search: {
    height: 49,
    marginTop: 20,
    marginHorizontal: H_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 18,
    paddingRight: 13,
    borderRadius: 26,
    borderWidth: 0.5,
    borderColor: '#E2E2E2',
    backgroundColor: Palette.bgCanvas,
  },
  searchIcon: { width: 20, height: 20 },
  searchInput: {
    flex: 1,
    height: '100%',
    fontFamily: FontFamily.regular,
    fontSize: 15,
    letterSpacing: -0.15,
    color: '#000000',
    // 웹에서 포커스 테두리 제거
    outlineStyle: 'none',
  } as object,
  clearBtn: {
    width: 22.65,
    height: 22.65,
    borderRadius: 11.32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E9E9E9',
  },
  clearIcon: { width: 14.18, height: 14.18 },

  body: { flex: 1 },

  // FR-04
  resultContent: { paddingHorizontal: H_PADDING, paddingTop: 18 },
  count: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.15,
    color: '#5B5B5B',
  },
  list: { marginTop: 9, borderRadius: 32, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.63)' },
  row: {
    height: 75,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 18,
  },
  rowArt: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F7F7',
    overflow: 'hidden',
  },
  rowText: { flex: 1 },
  rowName: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    lineHeight: 19.2,
    letterSpacing: -0.08,
    color: '#000000',
  },
  rowNameHit: { fontFamily: FontFamily.semiBold, color: Palette.textBrand },
  rowCategory: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 13.2,
    letterSpacing: -0.055,
    color: '#9E9E9E',
  },
  divider: { height: 1, backgroundColor: '#F4F4F4' },
  dividerLast: { backgroundColor: '#EDEDED' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  pillAdded: { backgroundColor: Palette.bgBrand, borderWidth: 0.5, borderColor: Palette.bgBrand },
  pillAdd: { backgroundColor: Palette.bgCanvas, borderWidth: 0.5, borderColor: Palette.bgBrand },
  addedIcon: { width: 9.66, height: 7.21 },
  addIcon: { width: 15.66, height: 15.66 },
  pillText: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 15.6, letterSpacing: -0.065 },
  pillTextAdded: { color: Palette.textOnBrand },
  pillTextAdd: { color: Palette.textBrand },

  // FR-05: 검색창 아래 77 (시안 252.2)
  empty: { alignItems: 'center', gap: 18, paddingTop: 77, paddingHorizontal: H_PADDING },
  emptyArt: { width: 68.76, height: 72.6 },
  emptyTexts: { width: '100%', alignItems: 'center', gap: 8, marginTop: -2 },
  emptyTitle: {
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 27.28,
    letterSpacing: -0.44,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  emptyBody: {
    fontFamily: FontFamily.suite,
    fontWeight: '500',
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.15,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  emptyBtn: {
    width: 259,
    height: 49,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgBrand,
  },
  emptyBtnText: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    lineHeight: 21.6,
    letterSpacing: -0.16,
    color: Palette.textOnBrand,
  },
});
