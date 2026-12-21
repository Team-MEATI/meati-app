import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProgressStepper } from '@/components/onboarding/progress-stepper';
import { Button, HelperText, Icon } from '@/components/ui';
import { FontFamily, Palette } from '@/constants/theme';
import { getOnboardingDraft, updateOnboardingDraft } from '@/lib/onboarding-draft';
import type { Language } from '@/lib/users-api';

// Figma: OB-04_Lang_Default (목록 열림, 미선택) / OB-04_Lang_Selected (닫힘 + 환율 미리보기)
// 언어 1개를 골라야 Next 가 활성화된다. (이슈 #25)
// 가격·환율 API 는 아직 없어서 미리보기 값은 예시로 고정한다. (API 명세서 "아직 없는 API")
const SEARCH = require('../../../assets/images/onboarding/icon-search.svg');
// 드롭다운 화살표는 로그인 화면의 꺾쇠 에셋을 돌려서 쓴다
const CHEVRON = require('../../../assets/images/auth/icon-arrow-left.svg');
const SWAP = require('../../../assets/images/onboarding/icon-swap.svg');

type LanguageOption = {
  value: Language;
  code: string;
  title: string;
  currency: string;
  /** 1 AUD 기준 예시 환율 */
  rate: string;
  /** 미리보기: Ribeye $12.99 를 이 언어로 */
  cutName: string;
  price: string;
};

// 시안 순서: 일본어 · 한국어 · 중국어 · 영어
const LANGUAGES: LanguageOption[] = [
  { value: 'ja', code: 'JP', title: 'Japanese', currency: 'JPY (¥)', rate: '¥98 = A$1', cutName: 'リブロース', price: '¥1,270' },
  { value: 'ko', code: 'KR', title: 'Korean', currency: 'KRW (₩)', rate: '₩1,385 = A$1', cutName: '꽃등심', price: '₩18,000' },
  { value: 'zh', code: 'CN', title: 'Chinese', currency: 'CNY (¥)', rate: '¥4.7 = A$1', cutName: '肉眼牛排', price: '¥61' },
  { value: 'en', code: 'AU', title: 'English Only', currency: 'AUD ($)', rate: 'No conversion', cutName: 'Ribeye', price: 'A$12.99' },
];

export default function LanguageScreen() {
  const insets = useSafeAreaInsets();
  // 설문 도중 OB-05 에서 돌아온 경우 고른 값을 유지한다
  const [selected, setSelected] = useState<Language | null>(getOnboardingDraft().language);
  const [open, setOpen] = useState(selected === null);
  const [query, setQuery] = useState('');

  const current = LANGUAGES.find((l) => l.value === selected) ?? null;
  const q = query.trim().toLowerCase();
  const filtered = q
    ? LANGUAGES.filter((l) => [l.title, l.code, l.currency, l.value].some((s) => s.toLowerCase().includes(q)))
    : LANGUAGES;

  const choose = (value: Language) => {
    setSelected(value);
    setOpen(false);
    setQuery('');
  };

  const onNext = () => {
    if (!selected) return;
    updateOnboardingDraft({ language: selected });
    router.push('/setup/doneness');
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <ProgressStepper step={1} />

        <View style={styles.header}>
          <Text style={styles.step}>Step 1 of 3</Text>
          <Text style={styles.title}>Pick your language & currency</Text>
          <Text style={styles.subtitle}>We&apos;ll translate meat cuts and convert prices while you shop.</Text>
        </View>

        {open || !current ? (
          // OB-04_Lang_Default — Dropdown/Open
          <View style={styles.dropdownOpen}>
            <View style={styles.search}>
              <Image source={SEARCH} contentFit="contain" style={styles.searchIcon} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search language"
                placeholderTextColor="#9E9E9E"
                autoCorrect={false}
                autoCapitalize="none"
                style={styles.searchInput}
              />
            </View>
            {filtered.map((l) => (
              <LanguageRow key={l.value} option={l} selected={l.value === selected} onPress={() => choose(l.value)} />
            ))}
            {filtered.length === 0 && <Text style={styles.empty}>No matching language.</Text>}
          </View>
        ) : (
          // OB-04_Lang_Selected — Dropdown/Closed + Live Preview
          <View style={styles.selectedGroup}>
            <Pressable
              onPress={() => setOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={`Language: ${current.title}. Change`}
              style={({ pressed }) => [styles.dropdownClosed, pressed && styles.pressed]}
            >
              <View style={[styles.avatar, styles.avatarActive]}>
                <Text style={styles.avatarTextActive}>{current.code}</Text>
              </View>
              <View style={styles.closedText}>
                <Text style={styles.closedTitle}>{current.title}</Text>
                <Text style={styles.closedSubtitle}>
                  {current.currency} · {current.rate}
                </Text>
              </View>
              <Image source={CHEVRON} contentFit="contain" tintColor="#000000" style={styles.arrowDown} />
            </Pressable>

            <View style={styles.preview}>
              <View style={styles.conversion}>
                <View style={[styles.ticket, styles.ticketFrom]}>
                  <Text style={styles.fromName}>Ribeye</Text>
                  <Text style={styles.fromPrice}>$12.99</Text>
                </View>
                <View style={styles.swap}>
                  <Image source={SWAP} contentFit="contain" style={styles.swapIcon} />
                </View>
                <View style={[styles.ticket, styles.ticketTo]}>
                  <Text style={styles.toName} numberOfLines={1}>
                    {current.cutName}
                  </Text>
                  <Text style={styles.toPrice} numberOfLines={1}>
                    {current.price}
                  </Text>
                </View>
              </View>
              <Text style={styles.previewCaption}>
                Ribeye ($12.99) ⇄ {current.cutName} ({current.price})
              </Text>
            </View>

            <View style={styles.note}>
              <Icon name="eye" size={15} color="#B8B8B8" />
              <Text style={styles.noteText}>Preview based on current exchange rates.</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 10 }]}>
        <HelperText text="Set from your phone language. Change it anytime." />
        <Button label="Next" onPress={onNext} disabled={!selected} />
      </View>
    </View>
  );
}

/** Figma: DS / List Option — 드롭다운 안의 언어 한 줄 */
function LanguageRow({ option, selected, onPress }: { option: LanguageOption; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [styles.row, selected && styles.rowSelected, pressed && styles.pressed]}
    >
      <View style={[styles.avatar, selected && styles.avatarActive]}>
        <Text style={selected ? styles.avatarTextActive : styles.avatarText}>{option.code}</Text>
      </View>
      <View style={styles.rowText}>
        <Text style={selected ? styles.rowTitleSelected : styles.rowTitle}>{option.title}</Text>
        <Text style={selected ? styles.rowSubtitleSelected : styles.rowSubtitle}>{option.currency}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEFEFE' },
  scroll: { paddingTop: 30, paddingHorizontal: 20, paddingBottom: 24 },
  header: { marginTop: 29.6, paddingHorizontal: 3, gap: 8 },
  step: { fontFamily: FontFamily.medium, fontSize: 9, lineHeight: 12.6, letterSpacing: -0.09, color: '#9E9E9E' },
  title: {
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 30,
    lineHeight: 35.4,
    letterSpacing: -0.9,
    color: Palette.textPrimary,
  },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18.2, letterSpacing: -0.13, color: Palette.textSecondary },

  // Dropdown/Open
  dropdownOpen: {
    marginTop: 42,
    padding: 12,
    gap: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    backgroundColor: '#FFFFFF',
  },
  search: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: Palette.bgMuted,
  },
  searchIcon: { width: 18, height: 18 },
  searchInput: {
    flex: 1,
    height: 44,
    padding: 0,
    fontFamily: FontFamily.medium,
    fontSize: 15,
    letterSpacing: -0.15,
    color: Palette.textPrimary,
  },
  empty: { paddingVertical: 12, textAlign: 'center', fontFamily: FontFamily.medium, fontSize: 13, color: Palette.textMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 8,
    paddingRight: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  rowSelected: { backgroundColor: Palette.bgBrandSubtle, borderColor: Palette.borderBrandStrong },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgMuted,
  },
  avatarActive: { backgroundColor: Palette.bgBrand },
  avatarText: { fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 17.55, letterSpacing: -0.13, color: Palette.textOption },
  avatarTextActive: { fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 17.55, letterSpacing: -0.13, color: '#FFFFFF' },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: FontFamily.medium, fontSize: 16, lineHeight: 20.8, letterSpacing: -0.16, color: Palette.textOption },
  rowTitleSelected: { fontFamily: FontFamily.semiBold, fontSize: 16, lineHeight: 20.8, letterSpacing: -0.16, color: Palette.textBrand },
  rowSubtitle: { fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 17.55, letterSpacing: -0.13, color: Palette.textSecondary },
  rowSubtitleSelected: { fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 17.55, letterSpacing: -0.13, color: Palette.textBrand },

  // Dropdown/Closed + Live Preview
  selectedGroup: { marginTop: 42, gap: 16 },
  dropdownClosed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 12,
    paddingRight: 16,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    backgroundColor: '#FFFFFF',
  },
  closedText: { flex: 1, gap: 2 },
  closedTitle: { fontFamily: FontFamily.semiBold, fontSize: 16, lineHeight: 20.48, letterSpacing: -0.24, color: Palette.textPrimary },
  closedSubtitle: { fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 18.2, letterSpacing: -0.065, color: Palette.textSecondary },
  // 오른쪽 꺾쇠(>)를 90° 회전 + 상하 반전해서 아래 방향(v)으로 쓴다
  arrowDown: { width: 15.978, height: 15.978, transform: [{ rotate: '90deg' }, { scaleY: -1 }] },
  preview: {
    padding: 18,
    gap: 14,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    backgroundColor: '#FFFFFF',
  },
  conversion: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ticket: { flex: 1, gap: 4, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 18, overflow: 'hidden' },
  ticketFrom: { backgroundColor: Palette.bgMuted },
  ticketTo: { backgroundColor: '#FAF6F0' },
  fromName: { fontFamily: FontFamily.medium, fontSize: 17, lineHeight: 21.76, letterSpacing: -0.255, color: Palette.textPrimary },
  fromPrice: { fontFamily: FontFamily.medium, fontSize: 20, lineHeight: 22, letterSpacing: -0.4, color: Palette.textSecondary },
  toName: { fontFamily: FontFamily.semiBold, fontSize: 17, lineHeight: 21.76, letterSpacing: -0.255, color: '#580B00' },
  toPrice: { fontFamily: FontFamily.bold, fontSize: 20, lineHeight: 22, letterSpacing: -0.4, color: Palette.textBrand },
  swap: {
    width: 30.21,
    height: 30.21,
    borderRadius: 15.105,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgBrand,
  },
  swapIcon: { width: 15.105, height: 15.105 },
  previewCaption: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18.2, letterSpacing: -0.065, color: '#A09994' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  noteText: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 15.36, letterSpacing: -0.18, color: '#B8B8B8' },

  footer: { paddingHorizontal: 24, paddingTop: 8, alignItems: 'center', gap: 13 },
  pressed: { opacity: 0.85 },
});
