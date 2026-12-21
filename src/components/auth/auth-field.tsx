import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { AuthColors } from '@/constants/auth-theme';
import { FontFamily } from '@/constants/theme';

const ICONS = {
  user: require('../../../assets/images/auth/icon-user-dark.svg'),
  mail: require('../../../assets/images/auth/icon-mail-dark.svg'),
  lock: require('../../../assets/images/auth/icon-lock-dark.svg'),
  mailMuted: require('../../../assets/images/auth/icon-mail-muted.svg'),
  lockMuted: require('../../../assets/images/auth/icon-lock-muted.svg'),
};
const EYE = require('../../../assets/images/auth/icon-eye.svg');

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
  const source = filled ? ICONS[icon] : icon === 'lock' ? ICONS.lockMuted : icon === 'mail' ? ICONS.mailMuted : ICONS.user;

  return (
    <View style={[styles.field, invalid && styles.invalid]}>
      <Image source={source} contentFit="contain" style={styles.icon} />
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
