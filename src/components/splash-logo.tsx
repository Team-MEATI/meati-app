import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

/**
 * 스플래시 로고 (마스코트 + MEATI 워드마크).
 * Figma `SP-01_Splash_Loading`의 로고 영역 기준이며,
 * 좌표는 로고 영역 좌상단(시안 기준 x=99.73, y=342.55)을 원점으로 한다.
 */

export const SPLASH_LOGO_WIDTH = 208.27;
export const SPLASH_LOGO_HEIGHT = 208.61;

const WORDMARK_BACK = require("../../assets/images/splash/wordmark-back.png");
const WORDMARK_FRONT = require("../../assets/images/splash/wordmark-front.png");
const MASCOT = require("../../assets/images/splash/mascot.svg");

export function SplashLogo() {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="MEATI"
      style={{ width: SPLASH_LOGO_WIDTH, height: SPLASH_LOGO_HEIGHT }}
    >
      <Image
        source={WORDMARK_BACK}
        contentFit="fill"
        style={styles.wordmarkBack}
      />
      <Image
        source={WORDMARK_FRONT}
        contentFit="fill"
        style={styles.wordmarkFront}
      />
      <Image source={MASCOT} contentFit="fill" style={styles.mascot} />
    </View>
  );
}

const styles = StyleSheet.create({
  wordmarkBack: {
    position: "absolute",
    left: 3.27,
    top: 110.82,
    width: 205.004,
    height: 97.793,
  },
  wordmarkFront: {
    position: "absolute",
    left: 0,
    top: 104.95,
    width: 205.004,
    height: 97.793,
  },
  // 그림자 + 흰 테두리 + 캐릭터가 한 장으로 들어 있다 (168 x 110).
  mascot: {
    position: "absolute",
    left: 25.38,
    top: 0,
    width: 168,
    height: 110,
  },
  // 포크 위 작은 호. 시안에서 영역 밖으로 번지는 만큼 키워서 배치한다.
  forkArc: {
    position: "absolute",
    left: 171.7 - 1,
    top: 109.61 - 1,
    width: 25.4,
    height: 11.15,
  },
});
