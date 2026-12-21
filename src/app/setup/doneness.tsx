import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProgressStepper } from '@/components/onboarding/progress-stepper';
import { SectionHeader } from '@/components/onboarding/section-header';
import { Button, HelperText, OptionCard } from '@/components/ui';
import { FontFamily, Palette } from '@/constants/theme';
import { getOnboardingDraft, updateOnboardingDraft } from '@/lib/onboarding-draft';
import { DONENESS_OPTIONS } from '@/lib/onboarding-options';
import type { Doneness } from '@/lib/users-api';

// Figma: OB-05_Doneness_Default / OB-05_Doneness_Selected (이슈 #26)
// 굽기 정도 1개를 골라야 Next 가 활성화된다. 값은 OB-06 에서 한 번에 저장한다.

export default function DonenessScreen() {
  const insets = useSafeAreaInsets();
  // OB-06 에서 돌아온 경우 고른 값을 유지한다
  const [selected, setSelected] = useState<Doneness | null>(getOnboardingDraft().preferredDoneness);

  const onNext = () => {
    if (!selected) return;
    updateOnboardingDraft({ preferredDoneness: selected });
    router.push('/setup/mart');
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ProgressStepper step={2} />

        <View style={styles.header}>
          <Text style={styles.step}>Step 2 of 3</Text>
          <Text style={styles.title}>How do you like your sizzle?</Text>
          <Text style={styles.subtitle}>We&apos;ll set your grill timer automatically.</Text>
        </View>

        <View style={styles.section}>
          {/* 시안의 "Pick all" 은 하나만 고르는 화면이라 넣지 않았다 */}
          <SectionHeader title="How do you like your steak?" />
          <View style={styles.options} accessibilityRole="radiogroup">
            {DONENESS_OPTIONS.map((o) => (
              <OptionCard
                key={o.value}
                title={o.title}
                subtitle={o.subtitle}
                selected={o.value === selected}
                onPress={() => setSelected(o.value)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 10 }]}>
        <HelperText text="Choose a doneness and at least one store to continue." />
        <Button label="Next" onPress={onNext} disabled={!selected} />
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
  section: { marginTop: 30.7, gap: 30 },
  options: { gap: 12 },
  footer: { paddingHorizontal: 24, paddingTop: 8, alignItems: 'center', gap: 13 },
});
