import { Image } from 'expo-image';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontFamily, Palette } from '@/constants/theme';
import { PRIMAL_CUT, SHEET_CUTS, findCut, type CutOption } from '@/lib/cut-catalog';
import type { MeatCut } from '@/lib/scan';

import { CutMap } from './cut-map';

/**
 * MT-02 Edit Cut Sheet (Figma 28:5506) — 스캔한 부위가 틀렸을 때 바꾸는 시트
 * 소 지도나 칩으로 고르고, 여기에도 없으면 Search all cuts 로 직접 검색한다.
 * 열 때마다 현재 부위에서 시작하도록 부모가 key 를 바꿔 다시 그린다.
 */
type Props = {
  visible: boolean;
  current: MeatCut;
  onUpdate: (option: CutOption) => void;
  onSearch: () => void;
  onClose: () => void;
  /** (iOS) 시트가 완전히 닫힌 뒤 */
  onDismiss?: () => void;
};

const icons = {
  cancel: require('../../../assets/images/ui/icon-cancel.svg'),
  search: require('../../../assets/images/fridge/icon-search.svg'),
  flame: require('../../../assets/images/scan/trait-flame.svg'),
  chef: require('../../../assets/images/scan/cut/icon-chef.svg'),
};

export function EditCutSheet({ visible, current, onUpdate, onSearch, onClose, onDismiss }: Props) {
  const insets = useSafeAreaInsets();
  // 아직 아무것도 고르지 않았으면 현재 부위를 보여준다
  const [picked, setPicked] = useState<CutOption | null>(null);

  const shown = picked ?? findCut(current);
  const label = picked?.nameEn ?? shown?.primal ?? current.nameEn;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
      onDismiss={onDismiss}
    >
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, { paddingBottom: 10 + Math.max(insets.bottom, 34) }]} accessibilityViewIsModal>
          <View style={styles.grabber} />

          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Wrong cut? Change it!
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={10}
              style={styles.close}
            >
              <Image source={icons.cancel} tintColor="#818181" style={styles.closeIcon} />
            </Pressable>
          </View>

          {/* 작은 화면에서는 가운데만 스크롤되고 Update 버튼은 항상 보인다 */}
          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} bounces={false}>
            <CutMap selected={shown?.primal ?? null} onSelect={(primal) => setPicked(PRIMAL_CUT[primal])} />

            <View style={styles.another}>
              <Text style={styles.anotherTitle}>Choose another cut</Text>
              <Pressable
                onPress={onSearch}
                accessibilityRole="button"
                hitSlop={8}
                style={({ pressed }) => [styles.searchPill, pressed && styles.pressed]}
              >
                <Image source={icons.search} tintColor="#F8F8F8" style={styles.searchIcon} />
                <Text style={styles.searchText}>Search all cuts</Text>
              </Pressable>
            </View>

            <View style={styles.chips}>
              {SHEET_CUTS.map((c) => {
                const on = picked?.key === c.key;
                return (
                  <Pressable
                    key={c.key}
                    onPress={() => setPicked(c)}
                    accessibilityRole="radio"
                    aria-checked={on}
                    style={[styles.chip, on && styles.chipOn]}
                  >
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>{c.nameEn}</Text>
                  </Pressable>
                );
              })}
            </View>

            {shown?.stats && (
              <View style={styles.stats}>
                <Stat label="Tenderness" value={shown.stats.tenderness} />
                <Stat label="Marbling" value={shown.stats.marbling} />
                <Stat label="Price" value={shown.stats.price} last />
              </View>
            )}

            {!!shown?.bestFor.length && (
              <View style={styles.bestFor}>
                <Text style={styles.bestForLabel}>Best for</Text>
                {shown.bestFor.map((b) => (
                  <View key={b} style={styles.bestChip}>
                    <Image source={b === 'Grill' || b === 'BBQ' ? icons.flame : icons.chef} style={styles.bestIcon} />
                    <Text style={styles.bestText}>{b}</Text>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          <Pressable
            onPress={() => (picked ? onUpdate(picked) : onClose())}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
          >
            <Text style={styles.ctaText} numberOfLines={1}>
              Update Cut “{label}”
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function Stat({ label, value, last }: { label: string; value: number; last?: boolean }) {
  return (
    <View style={[styles.stat, !last && styles.statLine]} accessible accessibilityLabel={`${label} ${value} of 5`}>
      <Text style={styles.statText}>{label}</Text>
      <View style={styles.dots}>
        {[1, 2, 3, 4, 5].map((n) => (
          <View key={n} style={[styles.dot, n <= value && styles.dotOn]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(60, 60, 60, 0.55)' },
  sheet: {
    maxHeight: '92%',
    paddingTop: 37,
    paddingHorizontal: 20,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: Palette.bgCanvas,
  },
  pressed: { opacity: 0.85 },
  grabber: {
    position: 'absolute',
    top: 12.25,
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#D9D9D9',
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: {
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 27.28,
    letterSpacing: -0.44,
    color: Palette.textPrimary,
  },
  close: {
    width: 22.65,
    height: 22.65,
    borderRadius: 11.32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E9E9E9',
  },
  closeIcon: { width: 14.18, height: 14.18 },

  scroll: { flexGrow: 0, flexShrink: 1, marginTop: 18.8 },

  another: { marginTop: 32.3, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  anotherTitle: { fontFamily: FontFamily.suite, fontWeight: '500', fontSize: 16, lineHeight: 19.2, color: '#000000' },
  searchPill: {
    height: 27,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8.06,
    paddingHorizontal: 10.74,
    borderRadius: 21.49,
    backgroundColor: '#C2C2C2',
  },
  searchIcon: { width: 11.78, height: 11.78 },
  searchText: { fontFamily: FontFamily.regular, fontSize: 13.43, lineHeight: 16.1, letterSpacing: -0.067, color: '#F8F8F8' },

  chips: { marginTop: 12.75, flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  chip: {
    height: 34.48,
    justifyContent: 'center',
    paddingHorizontal: 10.35,
    borderRadius: 20.69,
    backgroundColor: Palette.bgSubtle,
  },
  chipOn: { backgroundColor: Palette.bgBrandSubtle },
  chipText: {
    fontFamily: FontFamily.medium,
    fontSize: 12.07,
    lineHeight: 14.48,
    letterSpacing: -0.06,
    color: Palette.textMuted,
  },
  chipTextOn: { color: Palette.textBrand },

  stats: {
    marginTop: 22.5,
    paddingHorizontal: 16,
    paddingVertical: 2,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#DFDFDF',
  },
  stat: { height: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statLine: { borderBottomWidth: 0.5, borderBottomColor: '#DFDFDF' },
  statText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 16.8,
    letterSpacing: -0.07,
    color: Palette.textPrimary,
  },
  dots: { flexDirection: 'row', gap: 5 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#F8F8F8' },
  dotOn: { backgroundColor: Palette.bgBrand },

  bestFor: { marginTop: 13, paddingLeft: 2, flexDirection: 'row', alignItems: 'center', gap: 8 },
  bestForLabel: { fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 15.6, letterSpacing: -0.065, color: '#9E9E9E' },
  bestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#ECECEC',
  },
  bestIcon: { width: 14, height: 14 },
  bestText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 14.4,
    letterSpacing: -0.06,
    color: Palette.textPrimary,
  },

  cta: {
    height: 49,
    marginTop: 22.5,
    marginHorizontal: 4,
    paddingHorizontal: 24,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgBrand,
  },
  ctaText: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    lineHeight: 20.48,
    letterSpacing: -0.24,
    color: Palette.textOnBrand,
  },
});
