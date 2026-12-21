import { Image, type ImageSource } from 'expo-image';
import { StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

/**
 * 여러 조각 SVG 를 겹쳐 하나의 일러스트로 그린다. (Figma 의 Group 을 조각별로 export 한 경우)
 * inset  : 부모 대비 [top, right, bottom, left] 퍼센트 — 시안의 inset-[..%] 값 그대로
 * bleed  : 조각이 자기 박스 밖으로 살짝 넘치는 만큼 (시안의 안쪽 inset 음수 값)
 */
export type ArtLayer = {
  source: ImageSource;
  inset: [number, number, number, number];
  bleed?: [DimensionValue, DimensionValue, DimensionValue, DimensionValue];
};

type Props = {
  layers: ArtLayer[];
  style?: StyleProp<ViewStyle>;
};

const pct = (n: number): DimensionValue => `${n}%`;

export function LayeredArt({ layers, style }: Props) {
  return (
    <View pointerEvents="none" style={style}>
      {layers.map(({ source, inset, bleed }, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            top: pct(inset[0]),
            right: pct(inset[1]),
            bottom: pct(inset[2]),
            left: pct(inset[3]),
          }}
        >
          <Image
            source={source}
            contentFit="fill"
            style={
              bleed
                ? { position: 'absolute', top: bleed[0], right: bleed[1], bottom: bleed[2], left: bleed[3] }
                : StyleSheet.absoluteFill
            }
          />
        </View>
      ))}
    </View>
  );
}
