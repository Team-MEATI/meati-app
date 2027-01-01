import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontFamily, Palette } from '@/constants/theme';
import {
  CUT_CATALOG,
  POPULAR_CUTS,
  addRecentCut,
  filterCuts,
  getRecentCuts,
  loadCuts,
  toMeatCut,
  type CutOption,
} from '@/lib/cut-catalog';
import { scanSession } from '@/lib/scan';

/**
 * MT-02 부위 직접 검색 — 부위 바꾸기 시트에도 원하는 부위가 없을 때
 * - Default (Figma 28:5609): 최근에 고른 부위 + 인기 부위
 * - Result (28:5747) · Selected (28:5836): 검색 결과. 고르면 체크를 잠깐 보여준 뒤 스캔 결과로 돌아간다
 */

const icons = {
  back: require('../../assets/images/ui/icon-arrow-left.svg'),
  search: require('../../assets/images/fridge/icon-search.svg'),
  clear: require('../../assets/images/ui/icon-cancel.svg'),
  clock: require('../../assets/images/scan/cut/icon-clock.svg'),
  art: require('../../assets/images/scan/cut/cut-art.svg'),
  radioOn: require('../../assets/images/scan/cut/radio-on.svg'),
  empty: require('../../assets/images/fridge/empty-flame.svg'),
};

const H_PADDING = 20;
/** 체크 표시를 보여주는 시간 */
const SELECTED_MS = 350;

export default function CutSearchScreen() {
  const insets = useSafeAreaInsets();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [query, setQuery] = useState('');
  // 서버 목록이 오기 전에는 앱에 있는 부위로 바로 검색된다
  const [cuts, setCuts] = useState<CutOption[]>(CUT_CATALOG);
  const [recent, setRecent] = useState<string[]>([]);
  const [selected, setSelected] = useState<CutOption | null>(null);

  useEffect(() => {
    let alive = true;
    loadCuts().then((list) => alive && setCuts(list));
    getRecentCuts().then((list) => alive && setRecent(list));
    return () => {
      alive = false;
    };
  }, []);

  // 고른 부위를 결과에 반영하고 돌아간다. 그 전에 뒤로 가면 취소된다
  useEffect(() => {
    if (!selected) return;
    const t = setTimeout(() => {
      scanSession.changeCut(toMeatCut(selected), selected);
      addRecentCut(selected.nameEn);
      leave();
    }, SELECTED_MS);
    return () => clearTimeout(t);
  }, [selected]);

  // 새로고침 등으로 바꿀 스캔 결과가 없으면 카메라로 보낸다
  if (!scanSession.result) return <Redirect href="/scan" />;

  const q = query.trim();
  const results = filterCuts(cuts, q);
  const popular = POPULAR_CUTS.map((p) => cuts.find((c) => c.key === p.key) ?? p);

  const select = (option: CutOption) => {
    if (selected) return;
    Keyboard.dismiss();
    setSelected(option);
  };

  const clear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      <View style={styles.topBar}>
        <Pressable onPress={leave} accessibilityRole="button" accessibilityLabel="Back" hitSlop={12}>
          <Image source={icons.back} style={styles.backIcon} />
        </Pressable>
        <Text style={styles.topTitle}>Find a Cut</Text>
        <View style={styles.topSpacer} />
      </View>

      <View style={styles.search}>
        <Image source={icons.search} tintColor={q ? '#000000' : '#A1A5AC'} style={styles.searchIcon} />
        <TextInput
          ref={inputRef}
          value={query}
          onChangeText={setQuery}
          placeholder="Search beef cuts"
          placeholderTextColor="rgba(161,165,172,0.71)"
          selectionColor={Palette.bgBrand}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          style={styles.searchInput}
        />
        {!!query && (
          <Pressable
            onPress={clear}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={8}
            style={styles.clearBtn}
          >
            <Image source={icons.clear} tintColor="#818181" style={styles.clearIcon} />
          </Pressable>
        )}
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 16 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {!q && (
          <>
            {recent.length > 0 && (
              <View style={styles.recent}>
                <Text style={styles.recentLabel}>Recent</Text>
                {recent.map((name) => (
                  <Pressable
                    key={name}
                    onPress={() => setQuery(name)}
                    accessibilityRole="button"
                    accessibilityLabel={`Search ${name}`}
                    style={({ pressed }) => [styles.recentChip, pressed && styles.pressed]}
                  >
                    <Image source={icons.clock} style={styles.recentIcon} />
                    <Text style={styles.recentText} numberOfLines={1}>
                      {name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
            <Text style={[styles.popularTitle, recent.length === 0 && styles.popularFirst]} accessibilityRole="header">
              Popular Australian Beef Cuts
            </Text>
            <CutList cuts={popular} query="" selected={selected} onSelect={select} />
          </>
        )}

        {!!q && results.length > 0 && (
          <>
            <Text style={styles.count}>
              {results.length} {results.length === 1 ? 'Cut' : 'Cuts'} Found
            </Text>
            <CutList cuts={results} query={q} selected={selected} onSelect={select} />
          </>
        )}

        {!!q && results.length === 0 && (
          <View style={styles.empty}>
            <Image source={icons.empty} style={styles.emptyArt} />
            <View style={styles.emptyTexts}>
              <Text style={styles.emptyTitle}>No matching cut found</Text>
              <Text style={styles.emptyBody}>
                We couldn&apos;t find “{q}”.{'\n'}Check the spelling or try another name.
              </Text>
            </View>
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setQuery('');
              }}
              accessibilityRole="button"
              style={({ pressed }) => [styles.emptyBtn, pressed && styles.pressed]}
            >
              <Text style={styles.emptyBtnText}>See Popular Cuts</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/scan-result');
}

function CutList({
  cuts,
  query,
  selected,
  onSelect,
}: {
  cuts: CutOption[];
  query: string;
  selected: CutOption | null;
  onSelect: (option: CutOption) => void;
}) {
  return (
    <View style={styles.list}>
      {cuts.map((c, i) => {
        const on = selected?.key === c.key;
        return (
          <Pressable
            key={c.key}
            onPress={() => onSelect(c)}
            accessibilityRole="radio"
            accessibilityLabel={`${c.nameEn}, ${c.nameKr}`}
            aria-checked={on}
            style={({ pressed }) => [styles.row, i < cuts.length - 1 && styles.rowLine, pressed && styles.pressed]}
          >
            <Image source={icons.art} style={styles.rowArt} />
            <View style={styles.rowText}>
              <Text numberOfLines={1} style={styles.rowName}>
                <Highlight text={c.nameEn} query={query} />
                <Text style={styles.rowKorean}>
                  {'  ('}
                  <Highlight text={c.nameKr} query={query} />
                  {')'}
                </Text>
              </Text>
              {!!c.note && (
                <Text style={styles.rowNote} numberOfLines={1}>
                  {c.note}
                </Text>
              )}
            </View>
            {on ? <Image source={icons.radioOn} style={styles.radio} /> : <View style={[styles.radio, styles.radioOff]} />}
          </Pressable>
        );
      })}
    </View>
  );
}

/** 검색어와 같은 부분만 주황으로 */
function Highlight({ text, query }: { text: string; query: string }) {
  const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <Text style={styles.hit}>{text.slice(at, at + query.length)}</Text>
      {text.slice(at + query.length)}
    </>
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
  backIcon: { width: 18, height: 18, transform: [{ scaleX: -1 }] },
  topTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 17,
    lineHeight: 21.76,
    letterSpacing: -0.255,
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

  recent: {
    marginTop: 21,
    marginHorizontal: H_PADDING + 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  recentLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 15.6,
    letterSpacing: -0.065,
    color: Palette.textMuted,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#E2E2E2',
    backgroundColor: Palette.bgCanvas,
  },
  recentIcon: { width: 14, height: 14 },
  recentText: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 14.4, letterSpacing: -0.06, color: '#FF4F00' },
  popularTitle: {
    marginTop: 15,
    marginBottom: 13,
    marginHorizontal: H_PADDING + 8,
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 23.04,
    letterSpacing: -0.27,
    color: Palette.textPrimary,
  },

  popularFirst: { marginTop: 21 },

  count: {
    marginTop: 18,
    marginBottom: 9,
    marginHorizontal: H_PADDING,
    fontFamily: FontFamily.medium,
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.15,
    color: Palette.textMuted,
  },
  list: {
    marginHorizontal: H_PADDING,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#F4F4F4',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.57)',
  },
  row: { height: 75, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 17 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: '#F4F4F4' },
  rowArt: { width: 42, height: 42 },
  rowText: { flex: 1 },
  rowName: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: -0.075,
    color: Palette.textPrimary,
  },
  rowKorean: { fontFamily: FontFamily.medium, fontSize: 13, letterSpacing: -0.065, color: Palette.textSecondary },
  hit: { color: Palette.textBrand },
  rowNote: { fontFamily: FontFamily.regular, fontSize: 11, lineHeight: 13.2, letterSpacing: -0.055, color: '#9E9E9E' },
  radio: { width: 18, height: 18 },
  radioOff: { borderRadius: 9, borderWidth: 1, borderColor: '#9E9E9E' },

  // 냉장고 검색 결과 없음(FR-05)과 같은 모양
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
