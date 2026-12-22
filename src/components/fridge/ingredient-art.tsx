import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { FontFamily, Palette } from '@/constants/theme';
import type { ArtKey } from '@/lib/fridge-store';

const ART: Record<ArtKey, number> = {
  garlic: require('../../../assets/images/fridge/ing-garlic.svg'),
  butter: require('../../../assets/images/fridge/ing-butter.svg'),
  rosemary: require('../../../assets/images/fridge/ing-rosemary.svg'),
  onion: require('../../../assets/images/fridge/ing-onion.svg'),
  mushroom: require('../../../assets/images/fridge/ing-mushroom.svg'),
  lemon: require('../../../assets/images/fridge/ing-lemon.svg'),
  chilli: require('../../../assets/images/fridge/ing-chilli.svg'),
  tomato: require('../../../assets/images/fridge/ing-tomato.svg'),
  potato: require('../../../assets/images/fridge/ing-potato.svg'),
  bbqSauce: require('../../../assets/images/fridge/ing-bbq-sauce.svg'),
  broccoli: require('../../../assets/images/fridge/ing-broccoli.svg'),
  seaSalt: require('../../../assets/images/fridge/ing-sea-salt.svg'),
};

/** 선택 상태: 스티커 외곽선이 주황 (Figma RC-02) */
const ART_SELECTED: Record<ArtKey, number> = {
  garlic: require('../../../assets/images/fridge/ing-garlic-on.svg'),
  butter: require('../../../assets/images/fridge/ing-butter-on.svg'),
  rosemary: require('../../../assets/images/fridge/ing-rosemary-on.svg'),
  onion: require('../../../assets/images/fridge/ing-onion-on.svg'),
  mushroom: require('../../../assets/images/fridge/ing-mushroom-on.svg'),
  lemon: require('../../../assets/images/fridge/ing-lemon-on.svg'),
  chilli: require('../../../assets/images/fridge/ing-chilli-on.svg'),
  tomato: require('../../../assets/images/fridge/ing-tomato-on.svg'),
  potato: require('../../../assets/images/fridge/ing-potato-on.svg'),
  bbqSauce: require('../../../assets/images/fridge/ing-bbq-sauce-on.svg'),
  broccoli: require('../../../assets/images/fridge/ing-broccoli-on.svg'),
  seaSalt: require('../../../assets/images/fridge/ing-sea-salt-on.svg'),
};

/** 시안에서 마늘·레몬 그림만 41.02 대신 43.16 박스를 쓴다 */
const LARGE: Partial<Record<ArtKey, boolean>> = { garlic: true, lemon: true };

type Props = {
  art?: ArtKey;
  /** 그림이 없을 때(직접 추가) 첫 글자로 그린다 */
  name: string;
  /** 기본 그림 박스 크기 (시안 타일 41.02) */
  size: number;
  /** 주황 외곽선으로 강조한다 (레시피 탭의 재료 필터) */
  selected?: boolean;
};

export function IngredientArt({ art, name, size, selected = false }: Props) {
  if (!art) {
    return (
      <View style={[styles.initial, { width: size, height: size, borderRadius: size / 2 }, selected && styles.initialOn]}>
        <Text style={[styles.initialText, { fontSize: size * 0.42 }]}>{name.trim().charAt(0).toUpperCase()}</Text>
      </View>
    );
  }
  const box = LARGE[art] ? size * (43.16 / 41.02) : size;
  return (
    <View style={{ width: box, height: box }}>
      {/* 레몬은 박스 아래로 5.2% 넘친다 */}
      <Image
        source={(selected ? ART_SELECTED : ART)[art]}
        contentFit="fill"
        style={{ width: box, height: art === 'lemon' ? box * 1.052 : box }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  initial: { alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.bgBrandSubtle },
  initialOn: { borderWidth: 2, borderColor: Palette.borderBrandStrong },
  initialText: { fontFamily: FontFamily.semiBold, color: Palette.textBrandStrong },
});
