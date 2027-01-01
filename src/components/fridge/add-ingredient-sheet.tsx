import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Keyboard, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontFamily, Palette } from '@/constants/theme';
import { fridge, type ArtKey, type FridgeCategory } from '@/lib/fridge-store';

import { IngredientArt } from './ingredient-art';

/**
 * FR-06 Add Custom Ingredient 시트 (Figma 28:3566)
 * - 이름 + 카테고리 + 아이콘을 골라 내 냉장고에 넣는다.
 * - 이름을 입력하는 동안(키보드가 올라오면) 시트를 키보드 바로 위로 올리고,
 *   입력하지 않을 때는 시안 위치(화면 아래)에 둔다.
 * - 열 때마다 새로 시작하도록 부모가 key 를 바꿔 다시 그린다.
 */
type Props = {
  visible: boolean;
  /** 검색 결과 없음(FR-05)에서 열면 검색어를 미리 채운다 */
  initialName?: string;
  /** 저장에 실패하면 false */
  onAdd: (input: { name: string; category: FridgeCategory; art: ArtKey }) => Promise<boolean>;
  onClose: () => void;
  /** (iOS) 시트가 완전히 닫힌 뒤. 다음 모달은 이때 띄워야 iOS 에서 겹쳐 뜨지 않는다 */
  onDismiss?: () => void;
};

const CATEGORIES: FridgeCategory[] = ['Oils', 'Sauces', 'Herbs', 'Veggies', 'Other'];
const ICONS: ArtKey[] = ['bbqSauce', 'lemon', 'garlic', 'mushroom', 'seaSalt'];
const MAX_NAME = 24;

const icons = {
  // 닫기·지우기 x 는 같은 아이콘을 색만 바꿔 쓴다
  cancel: require('../../../assets/images/ui/icon-cancel.svg'),
  info: require('../../../assets/images/fridge/icon-info-orange.svg'),
};

/** 키보드 높이 (없으면 0). iOS 는 올라오기 전에, 안드로이드는 올라온 뒤에 이벤트가 온다 */
function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (e) =>
      setHeight(e.endCoordinates.height),
    );
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}

export function AddIngredientSheet({ visible, initialName = '', onAdd, onClose, onDismiss }: Props) {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const [name, setName] = useState(initialName);
  const [category, setCategory] = useState<FridgeCategory>('Oils');
  const [art, setArt] = useState<ArtKey>('bbqSauce');
  const [focused, setFocused] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const trimmed = name.trim();
  // 저장하는 동안에는 방금 넣은 이름이 이미 냉장고에 있으므로 중복으로 보지 않는다
  const duplicate = !saving && !!trimmed && fridge.hasName(trimmed);
  const canAdd = !!trimmed && !duplicate && !saving;

  const submit = async () => {
    if (!canAdd) return;
    Keyboard.dismiss();
    setFailed(false);
    setSaving(true);
    const ok = await onAdd({ name: trimmed, category, art });
    // 성공하면 시트가 닫히는 동안 모양이 바뀌지 않게 그대로 둔다
    if (ok) return;
    setSaving(false);
    setFailed(true);
  };

  // 키보드가 있으면 시트 안쪽 아래 여백을 키보드 높이만큼 늘려 내용을 키보드 위로 올린다
  // (시트 배경은 화면 아래까지 이어진다). 없으면 시안대로 홈 인디케이터 영역까지
  const paddingBottom = keyboard > 0 ? keyboard + 16 : 10 + Math.max(insets.bottom, 34);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
      onDismiss={onDismiss}
    >
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, { paddingBottom }]} accessibilityViewIsModal>
          <View style={styles.grabber} />

          {/* Sheet Header */}
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Add Custom Ingredient
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={10}
              style={styles.close}
            >
              <Image source={icons.cancel} tintColor="#818181" style={styles.closeIcon} />
            </Pressable>
          </View>

          {/* Input/Name */}
          <View style={styles.block}>
            <Text style={[styles.label, focused && styles.labelFocused]}>Name</Text>
            <View style={styles.field}>
              <Pressable
                onPress={() => setName('')}
                accessibilityRole="button"
                accessibilityLabel="Clear name"
                hitSlop={8}
                disabled={!name}
              >
                <Image source={icons.cancel} tintColor="#717171" style={styles.fieldIcon} />
              </Pressable>
              <TextInput
                value={name}
                onChangeText={setName}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                // 키보드의 완료(체크) 키는 키보드만 내린다. 추가는 Add to My Fridge 버튼으로
                onSubmitEditing={() => Keyboard.dismiss()}
                submitBehavior="blurAndSubmit"
                placeholder="e.g. Truffle oil"
                placeholderTextColor="rgba(161,165,172,0.71)"
                maxLength={MAX_NAME}
                editable={!saving}
                autoCorrect={false}
                returnKeyType="done"
                selectionColor={Palette.bgBrand}
                style={styles.input}
              />
            </View>
            {duplicate && <Text style={styles.error}>It&apos;s already in your fridge.</Text>}
          </View>

          {/* Category */}
          <View style={[styles.block, styles.categoryBlock]}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.chips}>
              {CATEGORIES.map((c) => {
                const on = c === category;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCategory(c)}
                    accessibilityRole="radio"
                    aria-checked={on}
                    style={[styles.chip, on ? styles.chipOn : styles.chipOff]}
                  >
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>{c}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Icon Picker */}
          <View style={[styles.block, styles.iconBlock]}>
            <Text style={styles.label}>Pick an icon</Text>
            <View style={styles.icons}>
              {ICONS.map((key) => {
                const on = key === art;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setArt(key)}
                    accessibilityRole="radio"
                    accessibilityLabel={key}
                    aria-checked={on}
                    style={[styles.iconTile, on && styles.iconTileOn]}
                  >
                    <IngredientArt art={key} name={key} size={41.02} />
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.info}>
            <Image source={icons.info} style={styles.infoIcon} />
            <Text style={styles.infoText}>Custom items still help us match recipes.</Text>
          </View>

          {failed && (
            <Text style={styles.error} accessibilityRole="alert">
              Couldn&apos;t save it. Please try again.
            </Text>
          )}

          <Pressable
            onPress={submit}
            disabled={!canAdd}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canAdd }}
            style={({ pressed }) => [styles.cta, !canAdd && styles.ctaDisabled, pressed && styles.pressed]}
          >
            <Text style={styles.ctaText}>{saving ? 'Adding…' : 'Add to My Fridge'}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(60, 60, 60, 0.55)' },
  sheet: {
    paddingTop: 37,
    paddingHorizontal: 20,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: Palette.bgCanvas,
  },
  pressed: { opacity: 0.85 },
  grabber: {
    position: 'absolute',
    top: 12.25,
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#D9D9D9',
  },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: {
    fontFamily: FontFamily.suite,
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 27.28,
    letterSpacing: -0.44,
    color: Palette.textPrimary,
  },
  close: {
    width: 22.65,
    height: 22.65,
    borderRadius: 11.32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E9E9E9',
  },
  closeIcon: { width: 14.18, height: 14.18 },

  block: { gap: 8, marginTop: 9.7 },
  categoryBlock: { marginTop: 17.4 },
  iconBlock: { marginTop: 9 },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    lineHeight: 15.6,
    letterSpacing: -0.065,
    color: Palette.textSecondary,
  },
  labelFocused: { color: Palette.textBrand },
  field: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#F7F7F7',
  },
  fieldIcon: { width: 18.68, height: 18.68 },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: FontFamily.medium,
    fontSize: 15,
    letterSpacing: -0.15,
    color: Palette.textPrimary,
    // 웹에서 포커스 테두리 제거
    outlineStyle: 'none',
  } as object,
  error: { fontFamily: FontFamily.regular, fontSize: 12, color: Palette.textDanger },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  chipOn: { backgroundColor: Palette.bgBrand },
  chipOff: { backgroundColor: Palette.bgCanvas, borderWidth: 0.5, borderColor: '#EEEEEE' },
  chipText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 14.4,
    letterSpacing: -0.06,
    color: '#454545',
  },
  chipTextOn: { fontFamily: FontFamily.semiBold, color: Palette.textOnBrand },

  icons: { flexDirection: 'row', gap: 10 },
  iconTile: {
    flex: 1,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAFAFA',
    borderWidth: 0.5,
    borderColor: '#FAFAFA',
    overflow: 'hidden',
  },
  iconTileOn: { backgroundColor: '#FFF3EB', borderColor: '#FFDAC9' },

  info: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 27 },
  infoIcon: { width: 14, height: 14 },
  infoText: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 14.4, color: Palette.textBrand },

  cta: {
    height: 49,
    marginTop: 10.2,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bgBrand,
  },
  ctaDisabled: { backgroundColor: Palette.bgDisabled },
  ctaText: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    lineHeight: 21.6,
    letterSpacing: -0.16,
    color: Palette.textOnBrand,
  },
});
