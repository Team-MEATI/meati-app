import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

// Figma: Dots (40 x 8) — 지름 8, 중심 간격 16
const DOT_SIZE = 8;
const DOT_GAP = 8;
const COUNT = 3;
const PALE = "#FFCDB6";
const ACTIVE = "#FFFFFF";

// 레퍼런스 영상(60fps, 1초 루프)에서 프레임 단위로 잰 타이밍
const LOOP_MS = 1000;
const STAGGER_MS = 143; // 다음 점이 뒤따라 떠오르는 간격
const RISE_MS = 233;
const FALL_MS = 267;
const SHRINK_MS = 133; // 착지 후 작은 점으로 줄어드는 시간

const LIFT = 9;
const SMALL_SCALE = 0.35; // 루프 시작/끝의 작은 점
const PEAK_SCALE = 1.5; // 이웃한 점끼리 닿지 않는 최대 크기

function easeInOut(t: number) {
  "worklet";
  return (1 - Math.cos(Math.PI * t)) / 2;
}

/** 루프 안의 시각(ms) → 점의 높이(0~1)와 크기 */
function dotState(time: number, index: number) {
  "worklet";
  const start = index * STAGGER_MS;
  const t = time - start;

  if (t < 0) {
    // 차례를 기다리며 서서히 기본 크기로 커진다
    return { lift: 0, scale: SMALL_SCALE + (1 - SMALL_SCALE) * (time / start) };
  }
  if (t < RISE_MS) {
    const lift = easeInOut(t / RISE_MS);
    const from = index === 0 ? SMALL_SCALE : 1; // 첫 점은 기다림 없이 바로 떠오른다
    return { lift, scale: from + (PEAK_SCALE - from) * lift };
  }
  if (t < RISE_MS + FALL_MS) {
    const lift = 1 - easeInOut((t - RISE_MS) / FALL_MS);
    return { lift, scale: 1 + (PEAK_SCALE - 1) * lift };
  }
  const shrink = Math.min((t - RISE_MS - FALL_MS) / SHRINK_MS, 1);
  return { lift: 0, scale: 1 - (1 - SMALL_SCALE) * shrink };
}

function Dot({ index, time }: { index: number; time: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const { lift, scale } = dotState(time.value, index);
    return {
      backgroundColor: interpolateColor(lift, [0, 1], [PALE, ACTIVE]),
      transform: [{ translateY: -LIFT * lift }, { scale }],
    };
  });
  return <Animated.View style={[styles.dot, style]} />;
}

/**
 * 점들이 제자리에서 왼쪽부터 차례로 떠오르며 커지고 진해졌다가,
 * 내려앉으며 연해지고 작아지는 물결 모양 로딩 표시.
 * 기기에서 '동작 줄이기'를 켜면 멈춘 점으로 보여준다.
 */
export function BouncingDots() {
  const time = useSharedValue(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    time.value = 0;
    time.value = withRepeat(
      withTiming(LOOP_MS, { duration: LOOP_MS, easing: Easing.linear }),
      -1,
      false,
    );
    return () => cancelAnimation(time);
  }, [time, reducedMotion]);

  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
    >
      {Array.from({ length: COUNT }, (_, i) =>
        reducedMotion ? (
          <View key={i} style={styles.dot} />
        ) : (
          <Dot key={i} index={i} time={time} />
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: DOT_SIZE,
    flexDirection: "row",
    gap: DOT_GAP,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: PALE,
  },
});
