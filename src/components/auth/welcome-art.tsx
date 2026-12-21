import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import {
  WELCOME_ART_HEIGHT,
  WELCOME_ART_WIDTH,
  WELCOME_PIECES,
  WELCOME_SOURCES,
} from '@/constants/welcome-art';

// Figma AU-09_Welcome 의 스티커 일러스트·컨페티 (402 x 874 프레임 기준 좌표)
export function WelcomeArt() {
  return (
    <View pointerEvents="none" style={styles.canvas}>
      {WELCOME_PIECES.map((p, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: p.left,
            top: p.top,
            width: p.width,
            height: p.height,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              width: p.innerWidth,
              height: p.innerHeight,
              transform: [{ rotate: `${p.rotate}deg` }],
            }}
          >
            <Image
              source={WELCOME_SOURCES[p.src]}
              contentFit="fill"
              tintColor={p.tint}
              style={
                p.inset
                  ? { position: 'absolute', ...p.inset }
                  : p.bleed
                    ? {
                        position: 'absolute',
                        left: -p.innerWidth * 0.0501,
                        top: -p.innerHeight * 0.1059,
                        width: p.innerWidth * 1.1002,
                        height: p.innerHeight * 1.2118,
                      }
                    : StyleSheet.absoluteFill
              }
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    position: 'absolute',
    top: 0,
    left: '50%',
    marginLeft: -WELCOME_ART_WIDTH / 2,
    width: WELCOME_ART_WIDTH,
    height: WELCOME_ART_HEIGHT,
  },
});
