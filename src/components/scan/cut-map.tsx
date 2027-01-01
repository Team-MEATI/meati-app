import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FontFamily, Palette } from '@/constants/theme';
import type { Primal } from '@/lib/cut-catalog';

/**
 * 소 부위 지도 (Figma 28:5583 Cut Map)
 * 고른 구역만 주황으로 칠한다. 좌표는 시안(362×150) 그대로이고, 좁은 화면에서는 가운데를 기준으로 여백만 줄어든다.
 */

const ASSETS = {
  leg: require('../../../assets/images/scan/cut/cow-leg.svg'),
  tail: require('../../../assets/images/scan/cut/cow-tail.svg'),
  head: require('../../../assets/images/scan/cut/cow-head.svg'),
  face: require('../../../assets/images/scan/cut/cow-face.svg'),
};

const LEGS = [90.72, 110.92, 278.23, 298.47];
const BODY = { left: 69.29, top: 27.54, width: 260.11, height: 89.55 };

/** left·width 는 몸통 안쪽 기준, label 은 지도 기준 */
const SECTIONS: { id: Primal; left: number; width: number; label: number }[] = [
  { id: 'Chuck', left: 0, width: 61.83, label: 81.56 },
  { id: 'Rib', left: 61.83, width: 51.17, label: 147.65 },
  { id: 'Loin', left: 113, width: 51.17, label: 195.63 },
  { id: 'Rump', left: 164.17, width: 44.77, label: 239.33 },
  { id: 'Round', left: 208.94, width: 51.17, label: 285.17 },
];

export function CutMap({ selected, onSelect }: { selected: Primal | null; onSelect: (primal: Primal) => void }) {
  return (
    <View style={styles.map}>
      <View style={styles.canvas}>
        {LEGS.map((left) => (
          <Image key={left} source={ASSETS.leg} style={[styles.leg, { left }]} />
        ))}
        <Image source={ASSETS.tail} style={styles.tail} />

        <View style={styles.body}>
          {SECTIONS.map((s) => (
            <View
              key={s.id}
              style={[
                styles.section,
                { left: s.left, width: s.width },
                selected === s.id && { backgroundColor: Palette.bgBrand },
              ]}
            />
          ))}
          {SECTIONS.slice(1).map((s) => (
            <View key={s.id} style={[styles.divider, { left: s.left - 1.5 }]} />
          ))}
        </View>

        <Image source={ASSETS.head} style={styles.head} />
        <Image source={ASSETS.face} style={styles.face} />

        {SECTIONS.map((s) => {
          const on = selected === s.id;
          return (
            <Text
              key={s.id}
              style={[
                styles.label,
                { left: s.label },
                on && styles.labelOn,
                // 목살 글자는 흰 얼굴과 겹쳐서, 골랐을 때는 얼굴 아래 주황 부분으로 내린다
                on && s.id === 'Chuck' && styles.chuckOn,
              ]}
            >
              {s.id}
            </Text>
          );
        })}

        {SECTIONS.map((s) => (
          <Pressable
            key={s.id}
            onPress={() => onSelect(s.id)}
            accessibilityRole="radio"
            accessibilityLabel={s.id}
            aria-checked={selected === s.id}
            style={[styles.hit, { left: BODY.left + s.left, width: s.width }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { height: 150, alignItems: 'center', borderRadius: 24, overflow: 'hidden', backgroundColor: Palette.bgBrandSubtle },
  canvas: { width: 362, height: 150, flexShrink: 0 },
  leg: { position: 'absolute', top: 110.69, width: 13.3, height: 23.45 },
  tail: { position: 'absolute', left: 322.65, top: 44.23, width: 14.98, height: 41.25 },
  body: { position: 'absolute', ...BODY, borderRadius: 36.25, overflow: 'hidden', backgroundColor: '#FFFFFF' },
  section: { position: 'absolute', top: 0, bottom: 0 },
  divider: { position: 'absolute', top: 0, bottom: 0, width: 3, backgroundColor: Palette.bgBrandSubtle },
  head: { position: 'absolute', left: 39.71, top: 26.01, width: 64.3, height: 55.77 },
  face: { position: 'absolute', left: 26.86, top: 15.86, width: 57.39, height: 61.77 },
  label: { position: 'absolute', top: 65.38, fontFamily: FontFamily.medium, fontSize: 11, lineHeight: 13.2, color: '#B6B6B6' },
  labelOn: { fontFamily: FontFamily.bold, color: '#FFFFFF' },
  chuckOn: { left: 87, top: 90 },
  hit: { position: 'absolute', top: BODY.top, height: BODY.height },
});
