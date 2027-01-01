import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CropBox } from '@/components/scan/crop-box';
import { FontFamily, Palette, Radius } from '@/constants/theme';
import { cropPhoto, type CropRect } from '@/lib/label-photo';
import { scanSession } from '@/lib/scan';

/**
 * MT-02 Gallery Crop (Figma 28:5250)
 * 갤러리에서 고른 사진에서 라벨만 잘라 분석으로 넘긴다.
 * 구석까지 자를 수 있도록 사진은 잘리지 않게(contain) 보여준다.
 */

const SCAN_BG = '#17110D';
const CREAM = '#F5EFE6';

const ASSETS = {
  close: require('../../assets/images/scan/icon-close.svg'),
  reset: require('../../assets/images/scan/fail/icon-reset.svg'),
  crop: require('../../assets/images/scan/icon-crop.svg'),
  spark: require('../../assets/images/scan/icon-spark.svg'),
};

/** 처음 보여주는 틀 (시안의 크기·위치) */
const DEFAULT_RECT: CropRect = { left: 0.14, top: 0.13, right: 0.86, bottom: 0.74 };

type Size = { width: number; height: number };

export default function ScanCropScreen() {
  const insets = useSafeAreaInsets();
  const [photo] = useState(() => scanSession.picked);
  const [area, setArea] = useState<Size | null>(null);
  const [source, setSource] = useState<Size | null>(null);
  const [rect, setRect] = useState(DEFAULT_RECT);
  const [working, setWorking] = useState(false);

  // 새로고침 등으로 고른 사진이 없으면 카메라로 보낸다
  if (!photo) return <Redirect href="/scan" />;

  // 사진이 영역 안에 다 들어오는 크기
  const scale = area && source ? Math.min(area.width / source.width, area.height / source.height) : 0;
  const shown = source && scale > 0 ? { width: source.width * scale, height: source.height * scale } : null;

  const close = () => (router.canGoBack() ? router.back() : router.replace('/scan'));

  const scan = async () => {
    if (working || !shown) return;
    setWorking(true);
    try {
      scanSession.start(await cropPhoto(photo, rect));
      router.replace('/scan-analyzing');
    } catch (e) {
      console.warn('[scan] crop failed', e);
      Alert.alert("Couldn't use this photo", 'Please try another one.');
      setWorking(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
        <View style={styles.topBar}>
          <Pressable
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
            style={({ pressed }) => [styles.iconBtn, styles.closeBtn, pressed && styles.pressed]}
          >
            <Image source={ASSETS.close} style={{ width: 21.81, height: 21.81 }} />
          </Pressable>
          <Text style={styles.title}>Crop to the Label</Text>
          <Pressable
            onPress={() => setRect(DEFAULT_RECT)}
            disabled={working}
            accessibilityRole="button"
            accessibilityLabel="Reset crop"
            hitSlop={8}
            style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          >
            <Image source={ASSETS.reset} style={{ width: 18, height: 18 }} />
          </Pressable>
        </View>
        <Text style={styles.subtitle}>Drag the corners around the label</Text>
      </View>

      <View
        style={styles.preview}
        onLayout={({ nativeEvent: { layout } }) => setArea({ width: layout.width, height: layout.height })}
      >
        <View style={shown ?? StyleSheet.absoluteFill}>
          <Image
            source={photo}
            contentFit="contain"
            style={StyleSheet.absoluteFill}
            onLoad={(e) => setSource({ width: e.source.width, height: e.source.height })}
            onError={() => {
              Alert.alert("Couldn't open this photo", 'Please try another one.');
              close();
            }}
          />
          {shown && <CropBox {...shown} rect={rect} onChange={setRect} disabled={working} />}
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 10 }]}>
        <View style={styles.chips}>
          <View style={styles.chip}>
            <Image source={ASSETS.crop} style={{ width: 12.95, height: 12.95 }} />
            <Text style={styles.chipText}>Fill the frame with the label</Text>
          </View>
          <View style={[styles.chip, { backgroundColor: Palette.bgBrand }]}>
            <Image source={ASSETS.spark} style={{ width: 14, height: 14 }} />
            <Text style={[styles.chipText, { color: Palette.textOnBrand }]}>Auto</Text>
          </View>
        </View>

        <View style={styles.buttons}>
          <Pressable
            onPress={() => router.dismissTo('/scan')}
            disabled={working}
            accessibilityRole="button"
            style={({ pressed }) => [styles.btn, styles.btnSecondary, pressed && styles.pressed]}
          >
            <Text style={styles.btnText}>Retake</Text>
          </Pressable>
          <Pressable
            onPress={scan}
            disabled={working || !shown}
            accessibilityRole="button"
            style={({ pressed }) => [styles.btn, styles.btnPrimary, (pressed || !shown) && styles.pressed]}
          >
            {working ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.btnText}>Scan This Photo</Text>}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SCAN_BG },
  pressed: { opacity: 0.85 },

  header: { paddingHorizontal: 20, paddingBottom: 20, alignItems: 'center' },
  topBar: {
    alignSelf: 'stretch',
    height: 44,
    marginBottom: -10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontFamily: FontFamily.semiBold, fontSize: 17, lineHeight: 21.76, letterSpacing: -0.255, color: CREAM },
  subtitle: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.15,
    color: 'rgba(245, 239, 230, 0.8)',
    textAlign: 'center',
  },
  iconBtn: {
    width: 35,
    height: 35,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  closeBtn: { backgroundColor: '#38332F' },

  preview: { flex: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: '#222222' },

  footer: { paddingTop: 28, paddingHorizontal: 20, gap: 33 },
  chips: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  chipText: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 14.4, letterSpacing: -0.06, color: CREAM },

  buttons: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, height: 49, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  btnSecondary: { borderWidth: 0.5, borderColor: '#7F6C56', backgroundColor: '#261D18' },
  btnPrimary: { backgroundColor: Palette.bgBrand },
  btnText: { fontFamily: FontFamily.medium, fontSize: 16, lineHeight: 20.48, letterSpacing: -0.24, color: '#FEFEFE' },
});
