import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  FridgeCard,
  GuideCard,
  HomeHeader,
  MapCard,
  RecipeCard,
  SectionTitle,
  TimerCard,
  type RecipePreview,
} from '@/components/home/home-cards';
import { fetchRecipe, toDifficulty } from '@/lib/recipes-api';
import { fetchMyProfile, type Language } from '@/lib/users-api';

/**
 * HM-01 홈 대시보드 (Figma 20:7104)
 * 지도·타이머·냉장고 값은 서버 API 가 생기기 전까지 임시 데이터로 보여준다.
 */

/**
 * 인기 레시피: 서버의 시연용 레시피 3개(id 2·3·4)에 연결한다. (API 명세서 "시연용 데이터")
 * 레시피 목록 API(GET /recipes)는 아직 없어서 id 는 여기서 고르고,
 * 난이도·조리 시간은 GET /recipes/:id 로 받아 덮어쓴다. (서버 제목은 한국어라 화면 문구는 영어로 둔다)
 * 평점은 서버에 없는 값이라 시안의 예시를 그대로 쓴다.
 * TODO: 레시피 목록 API 생기면 목록 통째로 서버 값으로 교체
 */
const POPULAR_RECIPES: RecipePreview[] = [
  {
    id: 2, // 서로인 스테이크
    title: 'Sirloin Steak',
    subtitle: 'Pan-seared · Juicy',
    rating: '4.9 · 2.1k cooks',
    difficulty: 'Easy',
    time: '15 min',
    image: require('../../../assets/images/home/recipe-sirloin.webp'),
  },
  {
    id: 3, // 오지 미트파이
    title: 'Aussie Meat Pie',
    subtitle: 'Flaky · Comfort food',
    rating: '4.8 · 2.1k cooks',
    difficulty: 'Medium',
    time: '75 min',
    image: require('../../../assets/images/home/recipe-meat-pie.png'),
  },
  {
    id: 4, // 비프 웰링턴
    title: 'Beef Wellington',
    subtitle: 'Golden pastry · Showstopper',
    rating: '4.7 · 1.3k cooks',
    difficulty: 'Hard',
    time: '120 min',
    image: require('../../../assets/images/home/recipe-wellington.webp'),
  },
];

/** 상단 로케일 칩 문구. 취향 설문(OB-04)에서 고른 언어를 따른다 */
const LOCALE_CHIP: Record<Language, string> = {
  ko: 'KR · ₩',
  ja: 'JP · ¥',
  zh: 'CN · ¥',
  en: 'AU · $',
};
const DEFAULT_LOCALE: Language = 'ko';

const H_PADDING = 20;
// 하단 탭 바(알약 64 + 스캔 버튼 돌출 19.64) 위로 마지막 내용이 올라오도록 남기는 여백
const TAB_BAR_SPACE = 100;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [nickname, setNickname] = useState<string>();
  const [language, setLanguage] = useState<Language>(DEFAULT_LOCALE);
  const [recipes, setRecipes] = useState(POPULAR_RECIPES);

  useEffect(() => {
    let alive = true;
    fetchMyProfile()
      .then((me) => {
        if (!alive) return;
        setNickname(me.nickname);
        if (me.language) setLanguage(me.language);
      })
      .catch(() => {}); // 비회원·오프라인이면 이름 없이 인사하고 기본 로케일을 쓴다

    // 하나가 실패해도 나머지는 반영하고, 실패한 카드는 위의 기본값을 그대로 보여준다
    Promise.allSettled(POPULAR_RECIPES.map((r) => fetchRecipe(r.id))).then((results) => {
      if (!alive) return;
      setRecipes(
        POPULAR_RECIPES.map((r, i) => {
          const res = results[i];
          if (res.status !== 'fulfilled') return r;
          return { ...r, difficulty: toDifficulty(res.value.difficulty), time: `${res.value.cookingTime} min` };
        }),
      );
    });

    return () => {
      alive = false;
    };
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: TAB_BAR_SPACE + Math.max(insets.bottom, 12),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.padded}>
          <HomeHeader
            nickname={nickname}
            locale={LOCALE_CHIP[language]}
            onLocalePress={() => router.push('/locale')}
            onAlarmPress={() => router.push('/notifications')}
            onProfilePress={() => router.push('/profile')}
          />
        </View>

        <View style={[styles.padded, styles.guide]}>
          <GuideCard eyebrow="See Guide" title="Weekend BBQ Deal Guide 🔥" onPress={() => router.push('/pairing')} />
        </View>

        <View style={[styles.padded, styles.grid]}>
          <FridgeCard onPress={() => router.push('/fridge')} onAddPress={() => router.push('/fridge')} />
          <View style={styles.rightCol}>
            <MapCard nearbyCount={12} onPress={() => router.navigate('/map')} />
            <TimerCard time="05:00" onPress={() => router.push('/timer')} />
          </View>
        </View>

        <View style={[styles.padded, styles.sectionTitle]}>
          <SectionTitle title="Today's Popular Recipes" action="See all" onActionPress={() => router.navigate('/recipe')} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.recipes}
        >
          {recipes.map((r) => (
            <RecipeCard
              key={r.id}
              recipe={r}
              onPress={() => router.push({ pathname: '/recipes/[id]', params: { id: r.id } })}
            />
          ))}
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // 폰이 다크 모드여도 시안처럼 밝은 배경
  screen: { flex: 1, backgroundColor: '#FEFEFE' },
  padded: { paddingHorizontal: H_PADDING },
  // 시안 기준 간격: 인사 70 → 가이드 150 → 카드 236 → 섹션 540 → 레시피 575
  guide: { marginTop: 37 },
  grid: { marginTop: 18, flexDirection: 'row', gap: 16 },
  rightCol: { flex: 174, gap: 12 },
  sectionTitle: { marginTop: 20, paddingHorizontal: 22 },
  recipes: { paddingHorizontal: 22, paddingTop: 12, gap: 15 },
});
