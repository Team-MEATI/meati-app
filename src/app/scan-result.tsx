import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IngredientArt } from '@/components/fridge/ingredient-art';
import { EditCutSheet } from '@/components/scan/edit-cut-sheet';
import { FontFamily, Palette } from '@/constants/theme';
import { toMeatCut, type CutOption } from '@/lib/cut-catalog';
import { useFridge, type ArtKey } from '@/lib/fridge-store';
import { fridgeMatches, scanSession, type ScanResult } from '@/lib/scan';

/**
 * MT-02 스캔 결과 (Figma: MT-02_Scan_Result_Success)
 * 읽은 호주 부위 ⇄ 한국 부위, 특징 칩, 냉장고 재료 매칭, 레시피·와인 추천, 다시 스캔 / 굽기 타이머.
 * 부위가 틀리면 Reselect meat cut → 부위 바꾸기 시트(MT-02_Edit_Cut_Sheet) → 없으면 부위 직접 검색(/cut-search).
 * 부위 이름은 GET /meat-cuts 에서 받은 실제 값, 가격 비교·특징·추천 카드는 아직 API 가 없어 데모 값이다. (lib/scan.ts)
 */

const ORANGE = '#FF590F';
const TEXT = '#231812';
const MUTED = '#7A6A5E';

const ASSETS = {
  back: require('../../assets/images/ui/icon-arrow-left.svg'),
  bookmark: require('../../assets/images/scan/icon-bookmark.svg'),
  check: require('../../assets/images/scan/icon-check-white.svg'),
  swap: require('../../assets/images/scan/icon-swap.svg'),
  fridge: require('../../assets/images/scan/icon-fridge.svg'),
  star: require('../../assets/images/scan/icon-star-small.svg'),
  recipe: require('../../assets/images/scan/recipe-garlic-butter-steak.jpg'),
  wine: require('../../assets/images/scan/wine-barossa-shiraz.jpg'),
};

const TRAIT_ICON: Record<ScanResult['traits'][number]['icon'], number> = {
  spark: require('../../assets/images/scan/trait-spark.svg'),
  star: require('../../assets/images/scan/trait-star.svg'),
  flame: require('../../assets/images/scan/trait-flame.svg'),
  check: require('../../assets/images/scan/trait-check.svg'),
};

export default function ScanResultScreen() {
  const insets = useSafeAreaInsets();
  const { items } = useFridge();
  const [result, setResult] = useState(() => scanSession.result);
  const [sheet, setSheet] = useState({ open: false, seq: 0 });
  const searchPending = useRef(false);

  // 부위 검색에서 고르고 돌아오면 바뀐 결과를 다시 읽는다
  useFocusEffect(
    useCallback(() => {
      if (scanSession.result) setResult(scanSession.result);
    }, []),
  );

  // 새로고침 등으로 결과가 없으면 카메라로 돌려보낸다
  if (!result) return <Redirect href="/scan" />;

  const { cut, ocr } = result;
  const awayPrice = ocr.priceText ?? '';
  const matches = fridgeMatches(items, result.pairingIngredients);
  const ready = matches.filter((m) => m.ready);

  const openSheet = () => setSheet((s) => ({ open: true, seq: s.seq + 1 }));
  const closeSheet = () => setSheet((s) => ({ ...s, open: false }));

  const updateCut = (option: CutOption) => {
    setResult(scanSession.changeCut(toMeatCut(option), option));
    closeSheet();
  };

  const openSearch = () => {
    closeSheet();
    // iOS 는 시트가 다 내려간 뒤(onDismiss)에 열어야 화면이 겹치지 않는다
    if (Platform.OS === 'ios') searchPending.current = true;
    else router.push('/cut-search');
  };

  const goHome = () => router.dismissTo('/home');

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      {/* 상단: 뒤로 · 제목 · 저장 */}
      <View style={styles.header}>
        <Pressable onPress={goHome} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} style={styles.back}>
          <Image source={ASSETS.back} style={styles.backIcon} />
        </Pressable>
        <Text style={styles.headerTitle}>Scan Result</Text>
        {/* TODO: MT-02_Saved_Toast — 저장 API 연결 */}
        <Pressable accessibilityRole="button" accessibilityLabel="Save" hitSlop={8} style={styles.bookmark}>
          <Image source={ASSETS.bookmark} style={{ width: 15.55, height: 15.55 }} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* 찍은 라벨 */}
        <View style={styles.label}>
          <Image source={result.photo} contentFit="cover" style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(30,4,4,0.45)']}
            locations={[0.27, 0.57]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.matched}>
            <Image source={ASSETS.check} style={{ width: 10.66, height: 10.66 }} />
            <Text style={styles.matchedText}>{result.cutEdited ? 'Cut Updated!' : 'Label Matched!'}</Text>
          </View>
        </View>

        {/* 호주 부위 ⇄ 한국 부위 */}
        <View style={styles.preview}>
          <View style={styles.conversion}>
            <View style={[styles.ticket, { backgroundColor: '#F5F5F7' }]}>
              <Text style={[styles.ticketName, { color: TEXT }]} numberOfLines={1}>
                {cut.nameEn}
              </Text>
              <Text style={[styles.ticketPrice, { color: MUTED }]}>{awayPrice}</Text>
            </View>
            <View style={styles.swap}>
              <Image source={ASSETS.swap} style={{ width: 15.11, height: 15.11 }} />
            </View>
            <View style={[styles.ticket, { backgroundColor: '#FAF6F0' }]}>
              <Text style={[styles.ticketName, { color: '#580B00' }]} numberOfLines={1}>
                {cut.nameKr}
              </Text>
              <Text style={[styles.ticketPrice, { color: ORANGE }]}>{result.krwPriceText}</Text>
            </View>
          </View>
          <Pressable onPress={openSheet} accessibilityRole="button" hitSlop={12} style={styles.reselect}>
            <Text style={styles.reselectText}>Reselect meat cut</Text>
          </Pressable>
        </View>

        {/* 특징 칩 */}
        <View style={styles.traits}>
          {result.traits.map((t) => (
            <View key={t.label} style={styles.trait}>
              <Image source={TRAIT_ICON[t.icon]} style={{ width: 14, height: 14 }} />
              <Text style={styles.traitText}>{t.label}</Text>
            </View>
          ))}
        </View>

        {/* 냉장고 재료 매칭 */}
        <Pressable onPress={() => router.push('/fridge')} style={styles.fridge} accessibilityRole="button">
          <View style={styles.fridgeHead}>
            <Image source={ASSETS.fridge} style={{ width: 26, height: 26 }} />
            <Text style={styles.fridgeText}>
              {ready.length > 0 ? 'Matches your fridge\n' : 'Pairs well with\n'}
              <Text style={styles.fridgeStrong}>{result.pairingIngredients.join(', ')}!</Text>
            </Text>
          </View>
          <View style={styles.fridgeItems}>
            <View style={styles.ingredients}>
              {matches.map((m) => (
                <View key={m.name} style={[styles.ingredient, !m.ready && styles.missing]}>
                  <IngredientArt art={m.item?.art ?? artFor(m.name)} name={m.name} size={26.18} />
                </View>
              ))}
            </View>
            <View style={styles.readySticker}>
              <Text style={styles.readyText}>
                {ready.length} of {matches.length} ready
              </Text>
            </View>
          </View>
        </Pressable>

        {/* 레시피 · 와인 추천 */}
        <View style={styles.cards}>
          <RecommendCard
            image={ASSETS.recipe}
            eyebrow="RECIPE"
            title="Garlic Butter Steak"
            meta="15 min · Easy"
            onPress={() => router.push('/recipe')}
          />
          <RecommendCard
            image={ASSETS.wine}
            eyebrow="WINE"
            title="Barossa Shiraz"
            meta="$10 · Woolworths"
            onPress={() => router.push('/pairing')}
          />
        </View>
      </ScrollView>

      {/* 하단 버튼 */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
        <Pressable
          onPress={() => router.replace('/scan')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.btn, styles.btnSecondary, pressed && styles.pressed]}
        >
          <Text style={styles.btnSecondaryText}>Scan Again</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/timer')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.btn, styles.btnPrimary, pressed && styles.pressed]}
        >
          <Text style={styles.btnPrimaryText}>Start Grill Timer</Text>
        </Pressable>
      </View>

      <EditCutSheet
        // 열 때마다 현재 부위에서 새로 고른다
        key={sheet.seq}
        visible={sheet.open}
        current={cut}
        onUpdate={updateCut}
        onSearch={openSearch}
        onClose={closeSheet}
        onDismiss={() => {
          if (searchPending.current) router.push('/cut-search');
          searchPending.current = false;
        }}
      />
    </View>
  );
}

/** 냉장고에 없는 재료도 그림은 보여준다 */
const PAIRING_ART: Record<string, ArtKey> = { garlic: 'garlic', butter: 'butter', rosemary: 'rosemary' };
function artFor(name: string): ArtKey | undefined {
  return PAIRING_ART[name.toLowerCase()];
}

function RecommendCard({
  image,
  eyebrow,
  title,
  meta,
  onPress,
}: {
  image: number;
  eyebrow: string;
  title: string;
  meta: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Image source={image} contentFit="cover" style={styles.cardImage} />
      <View style={styles.cardText}>
        <Text style={styles.cardEyebrow}>{eyebrow}</Text>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.cardMeta}>
          <Image source={ASSETS.star} style={{ width: 13.85, height: 13.85 }} />
          <Text style={styles.cardMetaText}>{meta}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEFEFE' },

  header: { height: 44, marginTop: 4, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', left: 20 },
  backIcon: { width: 18, height: 18, transform: [{ scaleX: -1 }] },
  headerTitle: { fontFamily: FontFamily.medium, fontSize: 17, lineHeight: 21.76, letterSpacing: -0.255, color: TEXT },
  bookmark: {
    position: 'absolute',
    right: 20,
    width: 28.53,
    height: 28.53,
    borderRadius: 14.26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ORANGE,
  },

  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24, gap: 20 },

  label: { height: 170, borderRadius: 28, overflow: 'hidden', backgroundColor: '#F3ECE3' },
  matched: {
    position: 'absolute',
    left: 16,
    top: 15,
    height: 23,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4.57,
    paddingHorizontal: 9.14,
    borderRadius: 12.19,
    backgroundColor: ORANGE,
  },
  matchedText: { fontFamily: FontFamily.medium, fontSize: 10, lineHeight: 12, letterSpacing: -0.05, color: '#FFFFFF' },

  preview: {
    gap: 14,
    padding: 18,
    borderRadius: 28,
    borderWidth: 0.5,
    borderColor: '#E4E4E4',
    backgroundColor: '#FFFFFF',
  },
  conversion: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ticket: { flex: 1, gap: 4, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 18 },
  ticketName: { fontFamily: FontFamily.suite, fontSize: 17, lineHeight: 21.76, letterSpacing: -0.255 },
  ticketPrice: { fontFamily: FontFamily.suite, fontWeight: '700', fontSize: 20, lineHeight: 22, letterSpacing: -0.4 },
  swap: {
    width: 30.21,
    height: 30.21,
    borderRadius: 15.1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ORANGE,
  },
  reselect: { alignSelf: 'flex-start' },
  reselectText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 18.2,
    letterSpacing: -0.065,
    color: '#A09994',
    textDecorationLine: 'underline',
  },

  traits: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  trait: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#EAEAEA',
    backgroundColor: '#FFFFFF',
  },
  traitText: { fontFamily: FontFamily.suite, fontSize: 12, lineHeight: 14.4, letterSpacing: -0.06, color: TEXT },

  fridge: { gap: 10, padding: 16, borderRadius: 24, backgroundColor: Palette.bgBrandSubtle },
  fridgeHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fridgeText: { flex: 1, fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 15.6, letterSpacing: -0.065, color: ORANGE },
  fridgeStrong: { fontFamily: FontFamily.extraBold },
  fridgeItems: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ingredients: { flexDirection: 'row', gap: 6.07 },
  ingredient: {
    width: 31.54,
    height: 31.54,
    borderRadius: 15.77,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#FFD8C6',
  },
  missing: { opacity: 0.4 },
  readySticker: { height: 32, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 16, backgroundColor: ORANGE },
  readyText: { fontFamily: FontFamily.semiBold, fontSize: 11, lineHeight: 13.2, letterSpacing: -0.055, color: '#FFFFFF' },

  cards: { flexDirection: 'row', gap: 14 },
  card: { flex: 1, gap: 6.92, padding: 8.65, borderRadius: 20.77, backgroundColor: '#F5F5F7' },
  cardImage: { height: 83.08, borderRadius: 15.58 },
  cardText: { gap: 1.73, paddingHorizontal: 3.46, paddingBottom: 3.46 },
  cardEyebrow: { fontFamily: FontFamily.semiBold, fontSize: 10, lineHeight: 13, letterSpacing: -0.1, color: ORANGE },
  cardTitle: { fontFamily: FontFamily.suite, fontWeight: '700', fontSize: 13.25, lineHeight: 17.89, letterSpacing: -0.13, color: '#353535' },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 3.46 },
  cardMetaText: { fontFamily: FontFamily.medium, fontSize: 9.52, lineHeight: 11.9, letterSpacing: -0.1, color: MUTED },

  footer: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingTop: 10, backgroundColor: '#FEFEFE' },
  btn: { flex: 1, height: 49, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  btnSecondary: { borderWidth: 0.5, borderColor: '#E4E4E4', backgroundColor: '#FFFFFF' },
  btnSecondaryText: { fontFamily: FontFamily.regular, fontSize: 16, lineHeight: 20.48, letterSpacing: -0.24, color: '#8E8E8E' },
  btnPrimary: { backgroundColor: ORANGE },
  btnPrimaryText: { fontFamily: FontFamily.medium, fontSize: 16, lineHeight: 20.48, letterSpacing: -0.24, color: '#FFFFFF' },

  pressed: { opacity: 0.85 },
});
