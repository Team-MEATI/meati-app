import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontFamily, Palette } from '@/constants/theme';
import { pickLabelPhoto } from '@/lib/label-photo';
import { scanSession } from '@/lib/scan';

/**
 * MT-02 Scan Result Fail (Figma 28:5202) — 라벨을 읽지 못했을 때
 * 다시 찍거나(카메라) 갤러리 사진을 골라 자른 뒤(/scan-crop) 다시 분석한다.
 */

const ASSETS = {
  back: require('../../assets/images/ui/icon-arrow-left.svg'),
  cancel: require('../../assets/images/ui/icon-cancel.svg'),
  info: require('../../assets/images/scan/fail/icon-info.svg'),
  moo: require('../../assets/images/scan/fail/moo-confused.png'),
};

const REASONS = [
  {
    text: 'Light glare on the plastic',
    icon: require('../../assets/images/scan/fail/reason-sun.svg'),
    size: { width: 14.8, height: 14.8 },
  },
  {
    text: 'Label is folded or cut off',
    icon: require('../../assets/images/scan/fail/reason-crop.svg'),
    size: { width: 14.8, height: 14.8 },
  },
  {
    text: 'Photo is a bit blurry',
    icon: require('../../assets/images/scan/fail/reason-hand.svg'),
    size: { width: 11.2, height: 13.67 },
  },
];

export default function ScanFailScreen() {
  const insets = useSafeAreaInsets();
  // 다른 사진을 고르는 동안 뒤에 있는 이 화면의 사진이 바뀌지 않게 처음 값을 잡아 둔다
  const [photo] = useState(() => scanSession.photo);
  const [picking, setPicking] = useState(false);

  const retake = () => router.dismissTo('/scan');

  const upload = async () => {
    if (picking) return;
    setPicking(true);
    await pickLabelPhoto();
    setPicking(false);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable
          onPress={retake}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={10}
          style={styles.back}
        >
          <Image source={ASSETS.back} style={styles.backIcon} />
        </Pressable>
        <Text style={styles.headerTitle}>Scan Result</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.label}>
          <Image source={photo} contentFit="cover" style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(30,4,4,0.45)']}
            locations={[0.27, 0.57]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.dim} />
          <View style={styles.sticker}>
            <Image source={ASSETS.cancel} tintColor="#FFFFFF" style={{ width: 13.18, height: 13.18 }} />
            <Text style={styles.stickerText}>Can&apos;t read</Text>
          </View>
        </View>

        <View style={styles.warning}>
          <View style={styles.warningHead}>
            <Image source={ASSETS.moo} style={{ width: 54.96, height: 52.77 }} />
            <View style={styles.warningText}>
              <Text style={styles.warningTitle} accessibilityRole="header">
                Couldn&apos;t read the label clearly
              </Text>
              <Text style={styles.warningBody}>Moo saw the pack, but the words were hard to read.</Text>
            </View>
          </View>
          <View style={styles.reasons}>
            {REASONS.map((r) => (
              <View key={r.text} style={styles.reason}>
                <View style={styles.reasonIcon}>
                  <Image source={r.icon} style={r.size} />
                </View>
                <Text style={styles.reasonText}>{r.text}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 10 }]}>
        <View style={styles.tip}>
          <Image source={ASSETS.info} style={{ width: 16, height: 16 }} />
          <Text style={styles.tipText}>Tip: Tilt the pack away from the light</Text>
        </View>
        <Pressable
          onPress={retake}
          accessibilityRole="button"
          style={({ pressed }) => [styles.btn, styles.btnPrimary, pressed && styles.pressed]}
        >
          <Text style={[styles.btnText, { color: Palette.textOnBrand }]}>Retake Photo</Text>
        </Pressable>
        <Pressable
          onPress={upload}
          disabled={picking}
          accessibilityRole="button"
          style={({ pressed }) => [styles.btn, styles.btnSecondary, pressed && styles.pressed]}
        >
          <Text style={styles.btnText}>Upload from Gallery</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEFEFE' },
  pressed: { opacity: 0.85 },

  header: { height: 44, marginTop: 4, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', left: 20 },
  backIcon: { width: 18, height: 18, transform: [{ scaleX: -1 }] },
  headerTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 17,
    lineHeight: 21.76,
    letterSpacing: -0.255,
    color: Palette.textPrimary,
  },

  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24, gap: 20 },
  label: { height: 170, borderRadius: 28, overflow: 'hidden', backgroundColor: Palette.bgWarm },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  sticker: {
    position: 'absolute',
    left: 14.18,
    top: 13.83,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 16,
    backgroundColor: '#D9383A',
  },
  stickerText: { fontFamily: FontFamily.regular, fontSize: 10, lineHeight: 12, letterSpacing: -0.05, color: '#FFFFFF' },

  warning: { gap: 12, padding: 16, borderRadius: 24, backgroundColor: '#FFD3CF' },
  warningHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  warningText: { flex: 1, gap: 3.7 },
  warningTitle: {
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 20.48,
    letterSpacing: -0.24,
    color: Palette.textPrimary,
  },
  warningBody: {
    maxWidth: 219,
    fontFamily: FontFamily.suite,
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16.8,
    letterSpacing: -0.06,
    color: Palette.textSecondary,
  },
  reasons: { gap: 6 },
  reason: {
    height: 41,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  reasonIcon: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  reasonText: {
    fontFamily: FontFamily.suite,
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 15.6,
    letterSpacing: -0.065,
    color: Palette.textPrimary,
  },

  footer: { paddingHorizontal: 24, paddingTop: 10, gap: 10, backgroundColor: '#FEFEFE' },
  tip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  tipText: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16.8, letterSpacing: -0.06, color: '#FF590F' },
  btn: { height: 49, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  btnPrimary: { backgroundColor: Palette.bgBrand },
  btnSecondary: { borderWidth: 1, borderColor: '#E4E4E4', backgroundColor: '#FFFFFF' },
  btnText: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    lineHeight: 20.48,
    letterSpacing: -0.24,
    color: Palette.textPrimary,
  },
});
