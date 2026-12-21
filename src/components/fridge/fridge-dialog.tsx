import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { FontFamily, Palette } from '@/constants/theme';
import type { FridgeItem } from '@/lib/fridge-store';

import { IngredientArt } from './ingredient-art';

const cancelIcon = require('../../../assets/images/ui/icon-cancel.svg');
const CONFETTI_RECT = require('../../../assets/images/shared/confetti.svg');
const CONFETTI_DOT = require('../../../assets/images/shared/confetti-dot.svg');

/**
 * 냉장고 화면 가운데 모달 (FR-03 Clear Modal · FR-07 Added Modal 의 공통 틀)
 * 카드 354×447, 오른쪽 위 x 버튼, 아래에 버튼 2개
 */
type DialogProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  body: string;
  /** 제목 위 그림 영역 */
  art: ReactNode;
  /** 제목과 버튼 사이 (Clear Modal 의 재료 동그라미) */
  extra?: ReactNode;
  primary: { label: string; onPress: () => void; tone: 'brand' | 'danger' };
  secondary: { label: string; onPress: () => void };
  /** 제목 블록과 버튼 사이 간격 (Clear 22.9 · Added 35.5) */
  buttonsTop?: number;
};

function FridgeDialog({ visible, onClose, title, body, art, extra, primary, secondary, buttonsTop = 22.9 }: DialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={styles.card} accessibilityViewIsModal>
          {art}
          <View style={styles.texts}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <Text style={styles.body}>{body}</Text>
          </View>
          {extra}
          <View style={[styles.buttons, { marginTop: buttonsTop }]}>
            <Pressable
              onPress={primary.onPress}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.btn,
                primary.tone === 'danger' ? styles.btnDanger : styles.btnBrand,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.btnText, primary.tone === 'danger' ? styles.btnDangerText : styles.btnBrandText]}>
                {primary.label}
              </Text>
            </Pressable>
            <Pressable
              onPress={secondary.onPress}
              accessibilityRole="button"
              style={({ pressed }) => [styles.btn, styles.btnOutline, pressed && styles.pressed]}
            >
              <Text style={styles.btnText}>{secondary.label}</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={10}
            style={styles.close}
          >
            <Image source={cancelIcon} tintColor="#818181" style={styles.closeIcon} />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/* ---------------- FR-03 Clear Modal (Figma 28:3286) ---------------- */

/** 미티 캐릭터 조각 (63×77.86 박스 기준 위치) */
const MASCOT = [
  { src: require('../../../assets/images/fridge/clear-mascot/m0.svg'), l: 0, t: 0, w: 63, h: 77.86 },
  { src: require('../../../assets/images/fridge/clear-mascot/m1.svg'), l: 12.33, t: 5.36, w: 47.07, h: 68.19 },
  { src: require('../../../assets/images/fridge/clear-mascot/m6.svg'), l: 1.32, t: 4.25, w: 24.14, h: 72.26 },
  { src: require('../../../assets/images/fridge/clear-mascot/m2.svg'), l: 34.62, t: 35.22, w: 17.33, h: 18.19 },
  { src: require('../../../assets/images/fridge/clear-mascot/m2.svg'), l: 22.43, t: 35.22, w: 17.33, h: 18.19 },
  { src: require('../../../assets/images/fridge/clear-mascot/m4.svg'), l: 28.8, t: 37.77, w: 9.34, h: 11.11 },
  { src: require('../../../assets/images/fridge/clear-mascot/m5.svg'), l: 41.12, t: 37.5, w: 9.21, h: 11.69 },
];

type ClearProps = {
  visible: boolean;
  items: FridgeItem[];
  onClear: () => void;
  onClose: () => void;
};

export function ClearFridgeModal({ visible, items, onClear, onClose }: ClearProps) {
  const n = items.length;
  return (
    <FridgeDialog
      visible={visible}
      onClose={onClose}
      title="Clear your fridge?"
      body={`This removes all ${n} item${n === 1 ? '' : 's'}.\nYour matched recipes will reset too.`}
      art={
        <View style={styles.mascot}>
          {MASCOT.map((m, i) => (
            <Image
              key={i}
              source={m.src}
              contentFit="fill"
              style={{ position: 'absolute', left: m.l, top: m.t, width: m.w, height: m.h }}
            />
          ))}
        </View>
      }
      extra={
        <View style={styles.clearItems}>
          {/* 시안은 3개. 많으면 4개까지만 보여준다 */}
          {items.slice(0, 4).map((it) => (
            <View key={it.id} style={styles.clearItem}>
              <IngredientArt art={it.art} name={it.name} size={41.02} />
            </View>
          ))}
        </View>
      }
      primary={{ label: 'Clear All', onPress: onClear, tone: 'danger' }}
      secondary={{ label: 'Cancel', onPress: onClose }}
    />
  );
}

/* ---------------- FR-07 Added Modal (Figma 28:2786) ---------------- */

/** 축하 조각 (354 폭 카드 기준 위치·회전). 공통 조각 모양에 색을 입힌다 */
const CONFETTI = [
  { src: CONFETTI_RECT, c: '#FFB595', l: 260.55, t: 138.07, bw: 13.92, bh: 9.47, w: 7.35, h: 12.83, r: -100.02 },
  { src: CONFETTI_RECT, c: '#FFB595', l: 248.85, t: 37.16, bw: 12.81, bh: 12.36, w: 6.5, h: 11.34, r: -131.21 },
  { src: CONFETTI_DOT, c: '#FFD0BC', l: 307.17, t: 115.13, bw: 8.56, bh: 8.56, w: 6.39, h: 6.39, r: 26.22 },
  { src: CONFETTI_DOT, c: '#FFD0BC', l: 45, t: 34.33, bw: 8.56, bh: 8.56, w: 6.39, h: 6.39, r: 26.22 },
  { src: CONFETTI_RECT, c: '#FFB595', l: 91.35, t: 147.1, bw: 15.79, bh: 11.63, w: 8.09, h: 14.12, r: -105.81 },
  { src: CONFETTI_RECT, c: '#FFB595', l: 90.62, t: 39.34, bw: 13.29, bh: 14.31, w: 7.17, h: 12.52, r: -37.22 },
  { src: CONFETTI_RECT, c: '#FFB595', l: 79.14, t: 94.02, bw: 9.36, bh: 12.45, w: 6.34, h: 11.06, r: 17.41 },
];

type AddedProps = {
  /** 방금 넣은 재료. null 이면 닫힘 */
  item: FridgeItem | null;
  onSeeRecipes: () => void;
  onAddMore: () => void;
  onClose: () => void;
};

export function AddedModal({ item, onSeeRecipes, onAddMore, onClose }: AddedProps) {
  return (
    <FridgeDialog
      visible={!!item}
      onClose={onClose}
      title="Added to your fridge!"
      body={'1 item saved.\nReady to see what you can cook?'}
      art={
        <>
          <View style={styles.confetti} pointerEvents="none">
            {CONFETTI.map((c, i) => (
              <View
                key={i}
                style={{
                  position: 'absolute',
                  left: c.l,
                  top: c.t,
                  width: c.bw,
                  height: c.bh,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Image
                  source={c.src}
                  contentFit="fill"
                  tintColor={c.c}
                  style={{ width: c.w, height: c.h, transform: [{ rotate: `${c.r}deg` }] }}
                />
              </View>
            ))}
          </View>
          <View style={styles.addedArt}>
            {item && <IngredientArt art={item.art} name={item.name} size={76} />}
          </View>
        </>
      }
      primary={{ label: 'See Recipes', onPress: onSeeRecipes, tone: 'brand' }}
      secondary={{ label: 'Add More', onPress: onAddMore }}
      buttonsTop={35.5}
    />
  );
}


const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(60, 60, 60, 0.55)',
  },
  card: {
    width: '100%',
    maxWidth: 354,
    alignItems: 'center',
    paddingTop: 47.57,
    paddingBottom: 28.5,
    paddingHorizontal: 24,
    borderRadius: 32,
    backgroundColor: Palette.bgCanvas,
    overflow: 'hidden',
  },
  pressed: { opacity: 0.85 },
  close: {
    position: 'absolute',
    top: 24.92,
    right: 24,
    width: 22.65,
    height: 22.65,
    borderRadius: 11.32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E9E9E9',
  },
  closeIcon: { width: 14.18, height: 14.18 },

  texts: { width: '100%', alignItems: 'center', gap: 8, marginTop: 12.4 },
  title: {
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 29.76,
    letterSpacing: -0.48,
    color: Palette.textPrimary,
    textAlign: 'center',
  },
  body: {
    fontFamily: FontFamily.suite,
    fontWeight: '500',
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.15,
    color: Palette.textSecondary,
    textAlign: 'center',
  },

  buttons: { width: '100%', gap: 10 },
  btn: { height: 49, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  btnBrand: { backgroundColor: '#FFF3E6' },
  btnDanger: { backgroundColor: '#FCE8E6' },
  btnOutline: { backgroundColor: Palette.bgCanvas, borderWidth: 0.5, borderColor: '#CFCFCF' },
  btnText: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    lineHeight: 20.48,
    letterSpacing: -0.24,
    color: Palette.textPrimary,
  },
  btnBrandText: { color: Palette.textBrand },
  btnDangerText: { color: '#D8484A' },

  // FR-03
  mascot: { width: 63, height: 77.86 },
  clearItems: { flexDirection: 'row', gap: 10, marginTop: 17.6 },
  clearItem: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F7F7',
    overflow: 'hidden',
  },

  // FR-07: 그림 123.37 → 제목까지 24, 제목 블록 → 버튼까지 35.5
  confetti: { position: 'absolute', top: 0, width: 354, height: 200, alignSelf: 'center' },
  addedArt: {
    width: 123.37,
    height: 123.37,
    borderRadius: 61.68,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F7F7',
    marginBottom: 11.6,
  },
});
