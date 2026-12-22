import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProgressStepper } from '@/components/onboarding/progress-stepper';
import { SectionHeader } from '@/components/onboarding/section-header';
import { Button, Chip, HelperText } from '@/components/ui';
import { FontFamily, Palette } from '@/constants/theme';
import { ApiError } from '@/lib/api';
import { DEMO_MODE } from '@/lib/demo';
import { getOnboardingDraft, resetOnboardingDraft, toPreferences, updateOnboardingDraft } from '@/lib/onboarding-draft';
import { ALL_MARTS, DONENESS_OPTIONS, MART_ROWS } from '@/lib/onboarding-options';
import { WELCOME_ROUTE } from '@/lib/post-auth';
import { savePreferences } from '@/lib/users-api';

// Figma: OB-06_Mart_Default / OB-06_Mart_Selected (이슈 #27)
// 마트를 1곳 이상 고르면 버튼이 "Start MEAT!" 로 바뀌고,
// 누르면 OB-04~06 에서 고른 값을 PATCH /users/me/preferences 로 한 번에 저장한 뒤 환영 화면(AU-09)으로 간다.
export default function MartScreen() {
  const insets = useSafeAreaInsets();
  const draft = getOnboardingDraft();
  const [marts, setMarts] = useState<string[]>(draft.preferredMarts);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasMart = marts.length > 0;
  const allPicked = marts.length === ALL_MARTS.length;
  const doneness = DONENESS_OPTIONS.find((o) => o.value === draft.preferredDoneness);

  const toggle = (name: string) => {
    setError(null);
    setMarts((prev) => (prev.includes(name) ? prev.filter((m) => m !== name) : [...prev, name]));
  };

  const pickAll = () => {
    setError(null);
    setMarts(allPicked ? [] : ALL_MARTS);
  };

  const onStart = async () => {
    if (!hasMart || saving) return;
    updateOnboardingDraft({ preferredMarts: marts });

    // 앞 단계 값이 비어 있으면(앱을 껐다 켜서 임시 값이 사라진 경우 등) 그 단계로 돌려보낸다
    const current = getOnboardingDraft();
    if (!current.language) return router.replace('/setup/language');
    if (!current.preferredDoneness) return router.replace('/setup/doneness');
    const prefs = toPreferences(current);
    if (!prefs) return;

    setSaving(true);
    setError(null);
    try {
      await savePreferences(prefs);
      resetOnboardingDraft();
      router.replace(WELCOME_ROUTE);
    } catch (e) {
      // 401 은 api.ts 가 이미 토큰을 지우고 로그인 화면으로 보냈다
      if (e instanceof ApiError && e.status === 401) return;
      if (DEMO_MODE) {
        // 시연 중에는 서버 문제로 흐름이 막히지 않도록 그대로 환영 화면으로 보낸다
        console.log('[demo] PATCH /users/me/preferences 실패:', (e as Error).message);
        resetOnboardingDraft();
        router.replace(WELCOME_ROUTE);
        return;
      }
      setError("Couldn't save your preferences. Please try again.");
      setSaving(false);
    }
  };

  let helper = <HelperText text="Choose a doneness and at least one store to continue." />;
  if (error) helper = <HelperText type="error" text={error} />;
  else if (hasMart && doneness)
    helper = <HelperText type="success" text={`Perfect! ${doneness.title} suits Scotch Fillet best.`} />;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ProgressStepper step={3} />

        <View style={styles.header}>
          <Text style={styles.step}>Step 3 of 3</Text>
          <Text style={styles.title}>Where do you usually shop?</Text>
          <Text style={styles.subtitle}>We&apos;ll tailor label scanning and wine pairings to your store.</Text>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Pick your go-to mart!" actionLabel="Pick all" onAction={pickAll} />
          {/* 시안처럼 두 줄로 두고, 화면 밖으로 넘치는 칩은 옆으로 밀어서 본다 */}
          <View style={styles.rows}>
            {MART_ROWS.map((row, i) => (
              <ScrollView
                key={i}
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.rowScroll}
                contentContainerStyle={[styles.row, { gap: i === 0 ? 9 : 10 }]}
              >
                {row.map((name) => (
                  <Chip key={name} label={name} badge selected={marts.includes(name)} onPress={() => toggle(name)} />
                ))}
              </ScrollView>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 10 }]}>
        {helper}
        <Button label={hasMart ? 'Start MEAT!' : 'Next'} onPress={onStart} disabled={!hasMart} loading={saving} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEFEFE' },
  scroll: { paddingTop: 30, paddingHorizontal: 20, paddingBottom: 24 },
  header: { marginTop: 29.6, gap: 8 },
  step: { fontFamily: FontFamily.medium, fontSize: 9, lineHeight: 12.6, letterSpacing: -0.09, color: '#9E9E9E' },
  title: {
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 29,
    lineHeight: 34.22,
    letterSpacing: -0.87,
    color: Palette.textPrimary,
  },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18.2, letterSpacing: -0.13, color: Palette.textSecondary },
  section: { marginTop: 30.7, gap: 21 },
  rows: { gap: 16 },
  // 오른쪽 여백(20)까지 칩이 이어지도록 화면 끝까지 넓힌다
  rowScroll: { marginRight: -20 },
  row: { alignItems: 'center', paddingRight: 20 },
  footer: { paddingHorizontal: 24, paddingTop: 8, alignItems: 'center', gap: 13 },
});
