import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { AuthColors } from '@/constants/auth-theme';
import { FontFamily } from '@/constants/theme';

const ICONS = {
  user: require('../../../assets/images/auth/icon-user-dark.svg'),
  mail: require('../../../assets/images/ui/icon-mail.svg'),
  lock: require('../../../assets/images/ui/icon-lock.svg'),
};
const EYE = require('../../../assets/images/ui/icon-eye.svg');
// 메일·자물쇠는 같은 아이콘을 색만 바꿔 쓴다 (입력 전 연한색 / 입력 후 진한색)
const ICON_DARK = '#5A4F45';
const ICON_MUTED = '#A89A8E';

type Props = TextInputProps & {
  icon: 'user' | 'mail' | 'lock';
  /** 비밀번호 입력: 눈 아이콘으로 표시/숨김 전환 */
  secure?: boolean;
  invalid?: boolean;
};

export function AuthField({ icon, secure, invalid, value, style, ...rest }: Props) {
  const [hidden, setHidden] = useState(true);
  const filled = !!value;
  // 시안: 비어 있으면 연한 아이콘, 입력되면 진한 아이콘
  // user 는 원본 색 그대로(시안에 연한 버전 없음)
  const tint = icon === 'user' ? undefined : filled ? ICON_DARK : ICON_MUTED;

  return (
    <View style={[styles.field, invalid && styles.invalid]}>
      <Image source={ICONS[icon]} contentFit="contain" tintColor={tint} style={styles.icon} />
      <TextInput
        {...rest}
        value={value}
        secureTextEntry={secure && hidden}
        placeholderTextColor={AuthColors.placeholder}
        style={[styles.input, style]}
      />
      {secure && (
        <Pressable
          hitSlop={10}
          onPress={() => setHidden((h) => !h)}
          accessibilityRole="button"
          accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
        >
          <Image source={EYE} contentFit="contain" style={[styles.eye, !hidden && styles.eyeOn]} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    height: 53,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: AuthColors.fieldBorder,
    backgroundColor: AuthColors.white,
  },
  invalid: { borderColor: AuthColors.errorBorder, backgroundColor: AuthColors.errorBackground },
  icon: { width: 20, height: 20 },
  input: {
    flex: 1,
    padding: 0,
    outlineWidth: 0, // 웹 기본 포커스 테두리 제거
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 19.6,
    letterSpacing: -0.14,
    color: AuthColors.inputText,
  },
  eye: { width: 18, height: 18, opacity: 0.6 },
  eyeOn: { opacity: 1 },
});
