import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Tag, type TagType } from '@/components/ui';
import type { Difficulty } from '@/lib/recipes-api';
import { FRIDGE_DECO, FRIDGE_MASCOT, GUIDE_MASCOTS } from '@/constants/home-art';
import { FontFamily, Palette, Radius, Spacing, Typography } from '@/constants/theme';

import { LayeredArt } from './layered-art';

// Figma: HM-01_Home_Default (20:7104) 의 카드들

const img = {
  dot: require('../../../assets/images/home/dot.svg'),
  alarm: require('../../../assets/images/home/icon-alarm.svg'),
  profile: require('../../../assets/images/home/icon-profile.svg'),
  chevron: require('../../../assets/images/home/icon-chevron-right.svg'),
  plus: require('../../../assets/images/ui/icon-plus.svg'),
  star: require('../../../assets/images/home/icon-star.svg'),
  map: require('../../../assets/images/home/map-bg.png'),
  gauge: require('../../../assets/images/home/timer-gauge.svg'),
  flame: require('../../../assets/images/home/timer-flame.svg'),
  rewind: require('../../../assets/images/home/timer-rewind.svg'),
  play: require('../../../assets/images/home/timer-play.svg'),
  cancel: require('../../../assets/images/ui/icon-cancel.svg'),
};

/** 누르면 살짝 흐려지는 카드 공통 래퍼 */
function Tappable({
  onPress,
  label,
  style,
  children,
}: {
  onPress?: () => void;
  label: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [style, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* 상단 인사 + 로케일 칩 + 알림·프로필                                                                */
/* ----------------------------------------------------------------------------------------------- */

type HeaderProps = {
  nickname?: string;
  locale: string;
  onLocalePress: () => void;
  onAlarmPress: () => void;
  onProfilePress: () => void;
};

export function HomeHeader({ nickname, locale, onLocalePress, onAlarmPress, onProfilePress }: HeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.greeting}>
        <Text style={styles.hello} numberOfLines={1}>
          {nickname ? `G'day, ${nickname}! 👋` : `G'day! 👋`}
        </Text>
        <Text style={styles.helloSub}>Your BBQ journey starts here.</Text>
      </View>
      <View style={styles.headerActions}>
        <Tappable onPress={onLocalePress} label="Language and currency" style={styles.localeChip}>
          <Image source={img.dot} style={styles.dot} />
          <Text style={styles.localeText}>{locale}</Text>
        </Tappable>
        <View style={styles.iconRow}>
          <Tappable onPress={onAlarmPress} label="Notifications" style={styles.iconBtn}>
            <Image source={img.alarm} style={styles.icon18} />
          </Tappable>
          <Tappable onPress={onProfilePress} label="Profile" style={styles.iconBtn}>
            {/* 18 박스 안 8.33% 여백 */}
            <Image source={img.profile} style={styles.profileGlyph} />
          </Tappable>
        </View>
      </View>
    </View>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* Guide Card — 썸네일 + eyebrow + 제목 + 꺾쇠                                                       */
/* ----------------------------------------------------------------------------------------------- */

export function GuideCard({ eyebrow, title, onPress }: { eyebrow: string; title: string; onPress: () => void }) {
  return (
    <Tappable onPress={onPress} label={title} style={styles.guide}>
      <View style={styles.guideThumb}>
        <LayeredArt layers={GUIDE_MASCOTS} style={styles.guideMascots} />
      </View>
      <View style={styles.guideText}>
        <Text style={styles.guideEyebrow}>{eyebrow}</Text>
        <Text style={styles.guideTitle} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <View style={styles.chevronBox}>
        <Image source={img.chevron} style={styles.chevron} />
      </View>
    </Tappable>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* 냉장고 카드 (비어 있음)                                                                            */
/* ----------------------------------------------------------------------------------------------- */

export function FridgeCard({ onPress, onAddPress }: { onPress: () => void; onAddPress: () => void }) {
  return (
    // 버튼 안에 버튼을 넣을 수 없어서(웹), 카드 전체를 누르는 영역과 Add 버튼을 형제로 둔다
    <View style={styles.fridgeWrap}>
      <Tappable onPress={onPress} label="My fridge" style={StyleSheet.absoluteFill}>
        <LinearGradient colors={['#FDE7CF', '#FF5C0F']} style={styles.fridge}>
          {/* 일러스트는 시안 크기(173×278) 박스에 고정해 카드 폭이 달라도 비율이 유지되게 한다 */}
          <View pointerEvents="none" style={styles.fridgeArtBox}>
            <LayeredArt layers={FRIDGE_DECO} style={StyleSheet.absoluteFill} />
            <LayeredArt layers={FRIDGE_MASCOT} style={StyleSheet.absoluteFill} />
          </View>
          <View style={styles.fridgeText}>
            <Text style={styles.fridgeTitle}>No fridge items yet...</Text>
            <Text style={styles.fridgeSub}>Tap to add ingredients!</Text>
          </View>
        </LinearGradient>
      </Tappable>
      <Tappable onPress={onAddPress} label="Add ingredients" style={styles.addBtn}>
        <Image source={img.plus} style={styles.addIcon} />
        <Text style={styles.addText}>Add ingredients</Text>
      </Tappable>
    </View>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* 공공 BBQ 지도 카드                                                                                */
/* ----------------------------------------------------------------------------------------------- */

export function MapCard({ nearbyCount, onPress }: { nearbyCount: number; onPress: () => void }) {
  return (
    <Tappable onPress={onPress} label="Public BBQ Map" style={styles.map}>
      <View style={styles.mapImageBox}>
        <Image source={img.map} contentFit="cover" style={styles.mapImage} />
        <LinearGradient colors={['rgba(102,102,102,0.33)', '#150507']} style={StyleSheet.absoluteFill} />
      </View>
      <View style={styles.mapText}>
        <Text style={styles.mapTitle}>Public BBQ Map</Text>
        <Text style={styles.mapSub}>{nearbyCount} free BBQs nearby</Text>
      </View>
    </Tappable>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* 굽기 타이머 카드                                                                                   */
/* ----------------------------------------------------------------------------------------------- */

export function TimerCard({ time, onPress }: { time: string; onPress: () => void }) {
  return (
    <Tappable onPress={onPress} label={`Grill timer ${time}`} style={styles.timer}>
      <View style={styles.timerInner}>
        <Image source={img.gauge} style={styles.gauge} />
        <View style={styles.flameBox}>
          <Image source={img.flame} style={styles.flame} />
        </View>
        <View style={styles.timerContent}>
          <Text style={styles.timerTime}>{time}</Text>
          <View style={styles.timerControls}>
            <Image source={img.rewind} style={styles.ctrlSmall} />
            <View style={styles.playCircle}>
              <Image source={img.play} style={styles.playGlyph} />
            </View>
            <View style={styles.cancelCircle}>
              <Image source={img.cancel} tintColor="#FFFFFF" style={styles.cancelGlyph} />
            </View>
          </View>
        </View>
      </View>
    </Tappable>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* Section Header + Recipe Card                                                                     */
/* ----------------------------------------------------------------------------------------------- */

export function SectionTitle({ title, action, onActionPress }: { title: string; action?: string; onActionPress?: () => void }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {!!action && (
        <Pressable onPress={onActionPress} accessibilityRole="link" hitSlop={8}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

export type RecipePreview = {
  /** 서버 레시피 id (GET /recipes/:id) */
  id: number;
  title: string;
  /** 서버에 없는 값이라 시연용 레시피에만 있다 */
  subtitle?: string;
  rating?: string;
  difficulty: Difficulty;
  time: string;
  /** 없으면 회색 상자만 보인다 */
  image?: ImageSource | number | string;
};

const DIFFICULTY_TAG: Record<Difficulty, TagType> = { Easy: 'success', Medium: 'brand', Hard: 'danger' };

export function RecipeCard({ recipe, onPress }: { recipe: RecipePreview; onPress: () => void }) {
  return (
    <Tappable onPress={onPress} label={recipe.title} style={styles.recipe}>
      <View style={styles.recipeImageBox}>
        {!!recipe.image && <Image source={recipe.image} contentFit="cover" style={StyleSheet.absoluteFill} />}
        <Tag label={recipe.difficulty} type={DIFFICULTY_TAG[recipe.difficulty]} style={styles.tagLeft} />
        <Tag label={recipe.time} type="white" showIcon={false} style={styles.tagRight} />
      </View>
      <View style={styles.recipeText}>
        <Text style={styles.recipeTitle} numberOfLines={1}>
          {recipe.title}
        </Text>
        {!!recipe.subtitle && (
          <Text style={styles.recipeSub} numberOfLines={1}>
            {recipe.subtitle}
          </Text>
        )}
        {!!recipe.rating && (
          <View style={styles.rating}>
            <View style={styles.starBox}>
              <Image source={img.star} style={styles.star} />
            </View>
            <Text style={styles.ratingText}>{recipe.rating}</Text>
          </View>
        )}
      </View>
    </Tappable>
  );
}

/* ----------------------------------------------------------------------------------------------- */

const FRIDGE_W = 173;
const FRIDGE_H = 278;

const styles = StyleSheet.create({
  pressed: { opacity: 0.85 },

  // header
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  greeting: { flex: 1, gap: 1 },
  hello: { fontFamily: FontFamily.suite, fontWeight: '800', fontSize: 21.34, lineHeight: 26.7, color: '#000000' },
  helloSub: {
    fontFamily: FontFamily.suite,
    fontSize: 12,
    lineHeight: 15.36,
    letterSpacing: -0.18,
    color: Palette.textPrimary,
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  localeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    backgroundColor: Palette.bgCanvas,
  },
  dot: { width: 5, height: 5 },
  localeText: { ...Typography.label10Medium, color: Palette.textPrimary },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  iconBtn: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  icon18: { width: 18, height: 18 },
  profileGlyph: { width: 15, height: 15 },

  // guide
  guide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    backgroundColor: Palette.bgCard,
  },
  guideThumb: { width: 52, height: 52, borderRadius: 16, overflow: 'hidden' },
  guideMascots: { position: 'absolute', left: 3.5, top: 7.72, width: 60, height: 36.553 },
  guideText: { flex: 1, gap: 1 },
  guideEyebrow: { ...Typography.label10Medium, color: Palette.textMaroon },
  guideTitle: { ...Typography.body14Medium, color: Palette.textPrimary },
  chevronBox: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  chevron: { width: 14.4, height: 14.4 },

  // fridge
  fridgeWrap: { flex: 173, height: FRIDGE_H, borderRadius: 26, overflow: 'hidden' },
  fridge: { flex: 1 },
  fridgeArtBox: { position: 'absolute', left: 0, top: 0, width: FRIDGE_W, height: FRIDGE_H },
  fridgeText: { position: 'absolute', left: 13, top: 72, right: 8, gap: 4 },
  fridgeTitle: { fontFamily: FontFamily.semiBold, fontSize: 13.71, lineHeight: 16.4, color: '#59181F' },
  fridgeSub: { fontFamily: FontFamily.regular, fontSize: 8.44, lineHeight: 10.1, color: '#59181F' },
  addBtn: {
    position: 'absolute',
    left: 14,
    right: 14,
    top: 223,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2.37,
    borderRadius: 15.25,
    backgroundColor: Palette.bgMaroon,
  },
  addIcon: { width: 7.68, height: 7.68 },
  addText: {
    fontFamily: FontFamily.medium,
    fontSize: 9.98,
    lineHeight: 10.26,
    letterSpacing: 0.2,
    color: Palette.textOnBrand,
  },

  // map
  map: { height: 174, borderRadius: Radius.xl, overflow: 'hidden', backgroundColor: '#DCDCDC' },
  mapImageBox: { position: 'absolute', left: -51, top: 0, width: 244, height: 199, overflow: 'hidden' },
  mapImage: { position: 'absolute', left: -34.48, top: -121.43, width: 310.9, height: 620.6 },
  mapText: { position: 'absolute', left: 14, top: 124, right: 14, gap: 1 },
  mapTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    lineHeight: 17.92,
    letterSpacing: -0.21,
    color: Palette.textOnBrand,
  },
  mapSub: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: -0.05,
    color: 'rgba(255,255,255,0.8)',
  },

  // timer
  timer: {
    height: 98,
    borderRadius: 18.87,
    borderWidth: 1,
    borderColor: Palette.borderDivider,
    backgroundColor: Palette.bgCard,
    overflow: 'hidden',
    alignItems: 'center',
  },
  timerInner: { width: 171, height: 96 },
  gauge: { position: 'absolute', left: 24.31, top: 12.94, width: 123.5, height: 68.34 },
  flameBox: {
    position: 'absolute',
    left: 101,
    top: 14.01,
    width: 26.17,
    height: 27.22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flame: { width: 22.68, height: 23.94, transform: [{ rotate: '9.09deg' }] },
  timerContent: { position: 'absolute', left: 59, top: 46.17, width: 53.38, gap: 4.73 },
  timerTime: {
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 17.85,
    lineHeight: 17.85,
    letterSpacing: -0.71,
    color: Palette.textBrand,
  },
  timerControls: { flexDirection: 'row', alignItems: 'center', gap: 7.57 },
  ctrlSmall: { width: 11.16, height: 11.16 },
  playCircle: {
    width: 15.94,
    height: 15.94,
    borderRadius: 13.86,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgBrand,
  },
  playGlyph: { width: 7.97, height: 7.97 },
  cancelCircle: {
    width: 11.16,
    height: 11.16,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF986A',
  },
  cancelGlyph: { width: 7.44, height: 7.44 },

  // section
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { ...Typography.heading18Bold, color: Palette.textPrimary },
  sectionAction: { ...Typography.body13Medium, color: Palette.textBrand, textDecorationLine: 'underline' },

  // recipe
  recipe: {
    width: 200,
    height: 183,
    padding: 10,
    gap: Spacing.sm,
    borderRadius: Radius.xl,
    backgroundColor: Palette.bgCard,
  },
  // 사진이 없는 레시피는 이 배경색만 보인다
  recipeImageBox: { height: 96, borderRadius: Radius.md, overflow: 'hidden', backgroundColor: '#E2E2E2' },
  tagLeft: { position: 'absolute', left: 8, top: 8 },
  tagRight: { position: 'absolute', right: 8, top: 8 },
  recipeText: { gap: 2, paddingHorizontal: 4, paddingBottom: 4 },
  recipeTitle: { ...Typography.heading16Bold, color: Palette.textPrimary },
  recipeSub: { ...Typography.body13Regular, color: Palette.textSecondary },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  starBox: { width: 13, height: 13, alignItems: 'center', justifyContent: 'center' },
  star: { width: 10.4, height: 10.4 },
  ratingText: { ...Typography.caption11Medium, color: Palette.textSecondary },
});
