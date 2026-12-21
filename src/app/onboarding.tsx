import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IntroArt } from '@/components/onboarding/intro-art';
import { Button } from '@/components/ui';
import { FontFamily, Palette } from '@/constants/theme';
import { markIntroSeen } from '@/lib/app-storage';

// Figma: OB-01_Onboarding_Scan / OB-02_Onboarding_Fridge / OB-03_Onboarding_BBQ (402 x 874 기준)
// 앱을 처음 켰을 때만 나오는 인트로. 끝까지 보거나 Skip 하면 다시 나오지 않는다. (시연 모드 제외)
// 로그인·회원가입 화면과 같은 화살표 에셋. 시안 색(#4E4E4E)은 tintColor 로 맞춘다.
const ARROW_LEFT = require('../../assets/images/auth/icon-arrow-left.svg');

const SLIDES = [
  {
    title: 'Scan Aussie Meat Labels',
    body: 'Snap any supermarket beef label to instantly see the cut, grade, and price in your language.',
  },
  {
    title: 'Cook with What You Have',
    body: 'Register your fridge items for tailored recipes,\neasy ingredient swaps, and budget wine pairings.',
  },
  {
    title: 'Grill Outdoors Like a Local',
    body: 'Find free public BBQ spots nearby and follow step-by-step timers for the perfect sizzle.',
  },
];
const LAST = SLIDES.length - 1;

export default function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [page, setPage] = useState(0);
  const isLast = page === LAST;

  const goTo = (next: number) => {
    scrollRef.current?.scrollTo({ x: next * width, animated: true });
    setPage(next);
  };

  // 스와이프로 넘긴 경우에도 현재 페이지를 맞춘다
  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPage(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const finish = async (to: Href) => {
    await markIntroSeen();
    router.replace(to);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      {/* TopBar: 첫 장은 뒤로 가기 없음, Skip 은 로그인으로 */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => goTo(page - 1)}
          disabled={page === 0}
          hitSlop={14}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={[styles.back, page === 0 && styles.hidden]}
        >
          {/* 시안에서도 arrow_icon/left 에셋을 180° 회전 + 상하 반전해서 사용한다 */}
          <Image source={ARROW_LEFT} contentFit="contain" tintColor="#4E4E4E" style={styles.backIcon} />
        </Pressable>
        <Text style={styles.skip} onPress={() => finish('/login')} accessibilityRole="button">
          Skip
        </Text>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumEnd}
        style={styles.pager}
      >
        {SLIDES.map((s, i) => (
          <View key={s.title} style={[styles.slide, { width }]}>
            <IntroArt index={i} />
            <View style={styles.textBlock}>
              <Text style={styles.title}>{s.title}</Text>
              <Text style={styles.body}>{s.body}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + (isLast ? 14 : 10) }]}>
        <View style={styles.indicator} accessibilityLabel={`Page ${page + 1} of ${SLIDES.length}`}>
          {SLIDES.map((s, i) => (
            <View key={s.title} style={i === page ? styles.dotActive : styles.dot} />
          ))}
        </View>
        <Button label={isLast ? 'Get Started' : 'Next'} onPress={() => (isLast ? finish('/signup') : goTo(page + 1))} />
        {isLast && (
          <Text style={styles.login} onPress={() => finish('/login')} accessibilityRole="link">
            Log in
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAFAFA' },
  topBar: {
    height: 44,
    marginHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: { width: 44, height: 44, justifyContent: 'center' },
  backIcon: { width: 18, height: 18, transform: [{ rotate: '180deg' }, { scaleY: -1 }] },
  hidden: { opacity: 0 },
  skip: { fontFamily: FontFamily.regular, fontSize: 15, lineHeight: 18, letterSpacing: -0.075, color: '#7A6A5E' },
  pager: { flexGrow: 0 },
  // 시안: TopBar 아래 30 부터 일러스트, 일러스트 아래 11 에 제목
  slide: { paddingTop: 30, overflow: 'hidden' },
  textBlock: { marginTop: 11, paddingHorizontal: 44, gap: 12 },
  title: {
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 28.3,
    letterSpacing: -0.72,
    textAlign: 'center',
    color: '#463225',
  },
  body: {
    fontFamily: FontFamily.suite,
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18.2,
    letterSpacing: -0.13,
    textAlign: 'center',
    color: '#7A6A5E',
  },
  footer: { marginTop: 'auto', paddingHorizontal: 24, alignItems: 'center', gap: 24 },
  indicator: { flexDirection: 'row', alignItems: 'center', gap: 4.7 },
  dot: { width: 6.27, height: 6.27, borderRadius: 3.135, backgroundColor: '#E7E7E7' },
  dotActive: { width: 15.58, height: 6.27, borderRadius: 3.135, backgroundColor: Palette.bgBrand },
  login: {
    marginTop: -9.5, // 버튼과 14.5 간격 (footer gap 24 에서 보정)
    fontFamily: FontFamily.medium,
    fontSize: 14,
    lineHeight: 16.8,
    color: '#878787',
    textDecorationLine: 'underline',
  },
});
