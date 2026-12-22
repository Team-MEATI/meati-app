import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontFamily, Palette, Radius } from '@/constants/theme';
import { DEMO_MODE } from '@/lib/demo';
import { SAMPLE_LABEL_PHOTO, scanSession } from '@/lib/scan';

/**
 * MT-01 라벨 스캔 카메라 (Figma: MT-01_Scan_Camera / MT-01_Scan_Permission)
 * 하단 탭 가운데 스캔 버튼 → 탭 바 없이 전체 화면으로 뜬다.
 *
 * - 처음 열면 OS 카메라 권한 창을 띄우고, 허용되면 가운데 영역에 카메라 미리보기를 보여준다.
 * - 권한을 받기 전에는 어두운 배경 + 뷰파인더 모서리만 보인다 (Scan_Permission 시안).
 * - 다시 물을 수 없게 거부된 경우 설정으로 보내는 안내를 띄운다.
 */

// 카메라 화면만 어두운 테마 (시안 메모: 라벨에 시선 집중 · 빛 반사 감소)
const SCAN_BG = '#17110D';
const CREAM = '#F5EFE6';
const CREAM_80 = 'rgba(245, 239, 230, 0.8)';
const GLASS = 'rgba(255, 255, 255, 0.14)';
const CLOSE_BG = '#38332F';
const PREVIEW_IDLE_BG = '#222222';

const ASSETS = {
  close: require('../../assets/images/scan/icon-close.svg'),
  help: require('../../assets/images/scan/icon-help.svg'),
  image: require('../../assets/images/scan/icon-image.svg'),
  boltOff: require('../../assets/images/scan/icon-bolt-off.svg'),
  crop: require('../../assets/images/scan/icon-crop.svg'),
  spark: require('../../assets/images/scan/icon-spark.svg'),
  shutter: require('../../assets/images/scan/shutter.svg'),
  viewfinder: require('../../assets/images/scan/viewfinder.svg'),
  viewfinderIdle: require('../../assets/images/scan/viewfinder-dim.svg'),
};

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [capturing, setCapturing] = useState(false);

  const granted = permission?.granted ?? false;
  const blocked = permission != null && !permission.granted && !permission.canAskAgain;

  // 화면에 들어오면 바로 권한을 요청한다 (OS 권한 창)
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) requestPermission();
  }, [permission, requestPermission]);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  // 시연 모드에서는 카메라를 못 쓰는 환경(웹·권한 거부)이어도 셔터를 누르면 샘플 라벨로 흐름을 보여준다
  const canShoot = (granted && cameraReady) || DEMO_MODE;

  const analyze = (photo: number | string) => {
    scanSession.start(photo);
    router.push('/scan-analyzing');
  };

  const takePicture = async () => {
    if (capturing) return;
    if (!granted || !cameraRef.current || !cameraReady) {
      if (DEMO_MODE) analyze(SAMPLE_LABEL_PHOTO);
      return;
    }
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      analyze(photo?.uri ?? SAMPLE_LABEL_PHOTO);
    } catch (e) {
      console.warn('[scan] takePicture failed', e);
      if (DEMO_MODE) analyze(SAMPLE_LABEL_PHOTO);
    } finally {
      setCapturing(false);
    }
  };

  // 갤러리에서 라벨 사진 고르기 — 시스템 사진 선택기를 써서 별도 권한 요청 없이 동작한다
  const pickFromGallery = async () => {
    if (capturing) return;
    setCapturing(true);
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (!picked.canceled && picked.assets[0]) analyze(picked.assets[0].uri);
    } catch (e) {
      console.warn('[scan] pickFromGallery failed', e);
    } finally {
      setCapturing(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* 상단: 닫기 · 제목 · 도움말 + 안내 문구 */}
      <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
        <View style={styles.topBar}>
          <Pressable
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
            style={({ pressed }) => [styles.iconBtnSm, { backgroundColor: CLOSE_BG }, pressed && styles.pressed]}
          >
            <Image source={ASSETS.close} style={{ width: 21.81, height: 21.81 }} />
          </Pressable>
          <Text style={styles.title}>Scan a Label</Text>
          {/* TODO: 스캔 도움말 */}
          <Pressable accessibilityRole="button" accessibilityLabel="Help" hitSlop={8} style={styles.iconBtnSm}>
            <Image source={ASSETS.help} style={{ width: 16.83, height: 16.83 }} />
          </Pressable>
        </View>
        <Text style={styles.subtitle}>Point at the Aussie beef label</Text>
      </View>

      {/* 가운데: 카메라 미리보기 + 뷰파인더 */}
      <View style={styles.preview}>
        {granted ? (
          <>
            <CameraView
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={torchOn}
              onCameraReady={() => setCameraReady(true)}
            />
            <View pointerEvents="none" style={styles.viewfinderWrap}>
              <Image source={ASSETS.viewfinder} style={{ width: 318.42, height: 244.75 }} />
            </View>
          </>
        ) : (
          <>
            <Image source={ASSETS.viewfinderIdle} contentFit="fill" style={StyleSheet.absoluteFill} />
            {blocked && (
              <View style={styles.blocked}>
                <Text style={styles.blockedTitle}>Camera access is off</Text>
                <Text style={styles.blockedBody}>Allow camera access in Settings to scan meat labels.</Text>
                <Pressable
                  onPress={() => Linking.openSettings()}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.settingsBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.settingsBtnText}>Open Settings</Text>
                </Pressable>
              </View>
            )}
          </>
        )}
      </View>

      {/* 하단: 촬영 팁 칩 + 갤러리 · 셔터 · 플래시 */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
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

        <View style={styles.controls}>
          <View style={styles.control}>
            <Pressable
              onPress={pickFromGallery}
              disabled={capturing}
              accessibilityRole="button"
              accessibilityLabel="Gallery"
              style={({ pressed }) => [styles.iconBtnLg, pressed && styles.dimmed]}>
              <Image source={ASSETS.image} style={{ width: 18.52, height: 16.68 }} />
            </Pressable>
          </View>

          <Pressable
            onPress={takePicture}
            disabled={!canShoot || capturing}
            accessibilityRole="button"
            accessibilityLabel="Take photo"
            style={({ pressed }) => [(!canShoot || capturing) && styles.dimmed, pressed && styles.shutterPressed]}
          >
            <Image source={ASSETS.shutter} style={{ width: 84, height: 84 }} />
          </Pressable>

          <View style={styles.control}>
            <Pressable
              onPress={() => setTorchOn((v) => !v)}
              disabled={!granted}
              accessibilityRole="switch"
              accessibilityLabel="Flash"
              aria-checked={torchOn}
              style={[styles.iconBtnLg, torchOn && { backgroundColor: Palette.bgBrand }]}
            >
              <Image source={ASSETS.boltOff} style={{ width: 18.7, height: 18.7 }} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SCAN_BG },

  header: { backgroundColor: SCAN_BG, paddingHorizontal: 23.5, paddingBottom: 20, alignItems: 'center' },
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
    color: CREAM_80,
    textAlign: 'center',
  },
  iconBtnSm: {
    width: 35,
    height: 35,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GLASS,
  },

  preview: { flex: 1, overflow: 'hidden', backgroundColor: PREVIEW_IDLE_BG },
  viewfinderWrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },

  blocked: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 48, gap: 8 },
  blockedTitle: { fontFamily: FontFamily.semiBold, fontSize: 17, color: CREAM, textAlign: 'center' },
  blockedBody: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: CREAM_80, textAlign: 'center' },
  settingsBtn: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Palette.bgBrand,
  },
  settingsBtnText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: Palette.textOnBrand },

  footer: { backgroundColor: SCAN_BG, paddingTop: 18.5, gap: 22.5, alignItems: 'center' },
  chips: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: GLASS,
  },
  chipText: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 14.4, letterSpacing: -0.06, color: CREAM },

  controls: {
    width: 362,
    maxWidth: '100%',
    height: 100,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  control: { width: 72, alignItems: 'center' },
  iconBtnLg: {
    width: 52,
    height: 52,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GLASS,
  },

  pressed: { opacity: 0.85 },
  shutterPressed: { transform: [{ scale: 0.94 }] },
  dimmed: { opacity: 0.5 },
});
