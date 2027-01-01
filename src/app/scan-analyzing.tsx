import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontFamily } from '@/constants/theme';
import { DEMO_MODE } from '@/lib/demo';
import { useFridge } from '@/lib/fridge-store';
import { atLeast, buildResult, matchKoreanCut, recognizeLabel, scanSession } from '@/lib/scan';

/**
 * MT-01 Analyzing Label (Figma: MT-01_Analyzing_Step1~3)
 * 찍은 사진으로 ① 라벨 글자 읽기 ② 한국 부위 찾기 ③ 냉장고 재료 비교 를 차례로 하고 결과 화면으로 넘어간다.
 * 지금 ①은 mock(서버 OCR 없음), ②는 실제 GET /meat-cuts 검색, ③은 기기의 냉장고 목록을 쓴다. (lib/scan.ts)
 */

const BG = '#1A130F';
const CARD = '#261D18';
const CREAM = '#F5EFE6';
const ORANGE = '#FF590F';

const ASSETS = {
  close: require('../../assets/images/scan/icon-close.svg'),
  moo: require('../../assets/images/scan/moo-reading.png'),
  done: require('../../assets/images/scan/step-done.svg'),
  working: require('../../assets/images/scan/step-working.svg'),
  info: require('../../assets/images/scan/icon-info.svg'),
};

type StepState = 'waiting' | 'working' | 'done';

const STEP_MS = 1300;
const LABEL_HEIGHT = 237;
/** 단계별 진행률 (시안 24% · 62% · 88%) */
const PROGRESS = [24, 62, 88, 100];

export default function ScanAnalyzingScreen() {
  const insets = useSafeAreaInsets();
  const { loaded: fridgeLoaded } = useFridge();
  const photo = scanSession.photo;
  // 개발·시연 중에 실패 흐름을 볼 때만 쓴다 (/scan-analyzing?fail=1)
  const { fail } = useLocalSearchParams<{ fail?: string }>();
  const simulateFail = (__DEV__ || DEMO_MODE) && fail === '1';

  const [step, setStep] = useState(0); // 0·1·2 진행 중, 3 완료
  const [cutText, setCutText] = useState<string | null>(null);
  const [priceText, setPriceText] = useState<string | null>(null);
  const [koreanName, setKoreanName] = useState<string | null>(null);
  const [fridgeText, setFridgeText] = useState<string | null>(null);
  const [progress] = useState(() => new Animated.Value(0));
  const [percent, setPercent] = useState(0);
  const cancelled = useRef(false);

  // 진행률 숫자 · 스캔 띠 애니메이션
  useEffect(() => {
    const id = progress.addListener(({ value }) => setPercent(Math.round(value)));
    return () => progress.removeListener(id);
  }, [progress]);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: PROGRESS[step],
      duration: STEP_MS * 0.8,
      useNativeDriver: false,
    }).start();
  }, [step, progress]);

  // 분석 순서대로 진행
  useEffect(() => {
    if (!fridgeLoaded) return;
    cancelled.current = false;

    (async () => {
      const ocr = await atLeast(STEP_MS, recognizeLabel(photo, { simulateFail }).catch(() => null));
      if (cancelled.current) return;
      if (!ocr?.cutText.trim()) {
        router.replace('/scan-fail');
        return;
      }
      setCutText(ocr.cutText);
      setPriceText(ocr.priceText);
      setStep(1);

      setKoreanName(null);
      const { cut, fromServer } = await atLeast(STEP_MS, matchKoreanCut(ocr));
      if (cancelled.current) return;
      setKoreanName(cut.nameKr);
      setStep(2);

      const result = buildResult(photo, ocr, cut, fromServer);
      setFridgeText(`${result.pairingIngredients.join(', ')}...`);
      await atLeast(STEP_MS, Promise.resolve());
      if (cancelled.current) return;
      setStep(3);

      scanSession.setResult(result);
      await new Promise((r) => setTimeout(r, 400));
      if (!cancelled.current) router.replace('/scan-result');
    })();

    return () => {
      cancelled.current = true;
    };
  }, [fridgeLoaded, photo, simulateFail]);

  const cancel = () => {
    cancelled.current = true;
    if (router.canGoBack()) router.back();
    else router.replace('/scan');
  };

  const states: StepState[] = [0, 1, 2].map((i) => (step > i ? 'done' : step === i ? 'working' : 'waiting'));
  const moo =
    step === 0
      ? { title: 'Reading the label...', body: 'Moo is reading the\nEnglish on the label.' }
      : { title: 'Finding the Korean cut...', body: 'Matching Aussie names\nto Korean ones.' };

  const bandHeight = progress.interpolate({ inputRange: [0, 100], outputRange: [0, LABEL_HEIGHT] });

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
      <StatusBar style="light" />

      {/* 상단: 닫기 · 제목 · 단계 스티커 */}
      <View style={styles.header}>
        <Pressable
          onPress={cancel}
          accessibilityRole="button"
          accessibilityLabel="Close"
          hitSlop={8}
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}
        >
          <Image source={ASSETS.close} style={{ width: 21.81, height: 21.81 }} />
        </Pressable>
        <Text style={styles.title}>Analyzing Label</Text>
        <View style={styles.sticker}>
          <Text style={styles.stickerText}>Step {Math.min(step + 1, 3)} of 3</Text>
        </View>
      </View>

      <View style={styles.body}>
        {/* 찍은 라벨 + 위에서 내려오는 스캔 띠 */}
        <View style={styles.label}>
          <Image source={photo} contentFit="cover" style={StyleSheet.absoluteFill} />
          <Animated.View style={[styles.band, { height: bandHeight }]}>
            <View style={styles.scanLine} />
          </Animated.View>
        </View>

        {/* Moo 상태 */}
        <View style={styles.mooCard}>
          <Image source={ASSETS.moo} contentFit="cover" style={{ width: 61.98, height: 64.86 }} />
          <View style={styles.mooText}>
            <Text style={styles.mooTitle} numberOfLines={1}>
              {moo.title}
            </Text>
            <Text style={styles.mooBody}>{moo.body}</Text>
          </View>
          <Text style={styles.percent}>{percent}%</Text>
        </View>

        {/* 3단계 진행 막대 */}
        <View style={styles.bars}>
          {states.map((s, i) => (
            <View
              key={i}
              style={[styles.bar, { backgroundColor: s === 'done' ? ORANGE : s === 'working' ? '#C5470F' : '#616161' }]}
            />
          ))}
        </View>

        {/* 단계 목록 */}
        <View style={styles.steps}>
          <StepRow
            title="Reading English Text"
            state={states[0]}
            detail={cutText ? [cutText, priceText].filter(Boolean).join(' · ') : 'Finding words on the label...'}
          />
          <StepRow
            title="Translating to Korean Cut"
            state={states[1]}
            detail={cutText ? `${toTitle(cutText)} → ${koreanName ?? ''}...` : 'Up next'}
          />
          <StepRow title="Checking Fridge Match" state={states[2]} detail={fridgeText ?? 'Up next'} last />
        </View>
      </View>

      {/* 하단: 안내 + 취소 */}
      <View style={styles.footer}>
        <View style={styles.helper}>
          <Image source={ASSETS.info} style={{ width: 16, height: 16 }} />
          <Text style={styles.helperText}>Please keep the app open while we scan.</Text>
        </View>
        <Pressable
          onPress={cancel}
          accessibilityRole="button"
          style={({ pressed }) => [styles.cancelBtn, pressed && styles.pressed]}
        >
          <Text style={styles.cancelText}>Cancel Scan</Text>
        </Pressable>
      </View>
    </View>
  );
}

function StepRow({ title, detail, state, last }: { title: string; detail: string; state: StepState; last?: boolean }) {
  const status = { done: 'Done', working: 'Working', waiting: 'Waiting' }[state];
  const statusColor = { done: '#61FF5F', working: ORANGE, waiting: '#A89A8E' }[state];
  const detailColor = { done: '#B8A99B', working: ORANGE, waiting: '#7A6A5E' }[state];
  return (
    <View style={[styles.stepRow, !last && styles.stepDivider]}>
      {state === 'waiting' ? (
        <View style={styles.pending} />
      ) : (
        <Image source={state === 'done' ? ASSETS.done : ASSETS.working} style={{ width: 23, height: 23 }} />
      )}
      <View style={styles.stepText}>
        <Text style={[styles.stepTitle, state === 'waiting' && { color: '#A89A8E' }]} numberOfLines={1}>
          {title}
        </Text>
        <Text style={[styles.stepDetail, { color: detailColor }]} numberOfLines={1}>
          {detail}
        </Text>
      </View>
      <Text style={[styles.stepStatus, { color: statusColor }]}>{status}</Text>
    </View>
  );
}

const toTitle = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  header: { height: 44, marginTop: 4, paddingHorizontal: 20, justifyContent: 'center' },
  close: {
    position: 'absolute',
    left: 20,
    width: 35,
    height: 35,
    borderRadius: 17.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#38332F',
  },
  title: {
    alignSelf: 'center',
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    lineHeight: 21.76,
    letterSpacing: -0.255,
    color: CREAM,
  },
  sticker: {
    position: 'absolute',
    right: 18,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#3A2418',
  },
  stickerText: { fontFamily: FontFamily.medium, fontSize: 11, lineHeight: 13.2, letterSpacing: -0.055, color: ORANGE },

  body: { flex: 1, paddingHorizontal: 20, paddingTop: 22, gap: 21 },
  label: { height: LABEL_HEIGHT, borderRadius: 28, overflow: 'hidden', backgroundColor: '#F3ECE3' },
  band: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: 'rgba(232, 106, 36, 0.33)' },
  scanLine: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, backgroundColor: ORANGE },

  mooCard: {
    height: 104,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    backgroundColor: CARD,
  },
  mooText: { flex: 1, gap: 4 },
  mooTitle: { fontFamily: FontFamily.semiBold, fontSize: 17, lineHeight: 21.76, letterSpacing: -0.255, color: '#FFFFFF' },
  mooBody: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18.2, letterSpacing: -0.065, color: '#7A6A5E' },
  percent: { fontFamily: FontFamily.bold, fontSize: 26, lineHeight: 28.6, letterSpacing: -0.52, color: ORANGE },

  bars: { flexDirection: 'row', gap: 9 },
  bar: { flex: 1, height: 2, borderRadius: 3 },

  steps: { paddingHorizontal: 16, paddingVertical: 4, borderRadius: 24, backgroundColor: CARD },
  stepRow: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepDivider: { borderBottomWidth: 1, borderBottomColor: '#3D2F26' },
  pending: { width: 23, height: 23, borderRadius: 14, borderWidth: 2, borderColor: '#A89A8E' },
  stepText: { flex: 1, gap: 2 },
  stepTitle: { fontFamily: FontFamily.medium, fontSize: 15, lineHeight: 18, letterSpacing: -0.075, color: '#FFFFFF' },
  stepDetail: { fontFamily: FontFamily.medium, fontSize: 12, lineHeight: 14.4 },
  stepStatus: { fontFamily: FontFamily.medium, fontSize: 11, lineHeight: 13.2 },

  footer: { paddingHorizontal: 24, gap: 13, alignItems: 'center' },
  helper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  helperText: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16.8, letterSpacing: -0.06, color: '#868686' },
  cancelBtn: {
    alignSelf: 'stretch',
    height: 49,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CARD,
  },
  cancelText: { fontFamily: FontFamily.semiBold, fontSize: 16, lineHeight: 20.48, letterSpacing: -0.24, color: '#FFFFFF' },

  pressed: { opacity: 0.85 },
});
