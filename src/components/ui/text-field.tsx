import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { Palette, Radius, Spacing, Typography } from '@/constants/theme';

import { Icon, type IconName } from './icon';

// Figma: DS / Text Field — State: Default · Filled · Focused · Error
type Props = Omit<TextInputProps, 'style'> & {
  /** 앞 아이콘 (mail · lock · user) */
  icon?: IconName;
  /** 비밀번호 입력: 뒤에 눈 아이콘으로 표시/숨김 전환 */
  secure?: boolean;
  /** 에러 상태. 문자열이면 아래에 에러 메시지로 보여 준다 */
  error?: boolean | string;
  /** 에러가 아닐 때 아래에 보여 줄 안내 문구 */
  helperText?: string;
  containerStyle?: StyleProp<ViewStyle>;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function TextField({
  ref,
  icon,
  secure,
  error,
  helperText,
  containerStyle,
  value,
  onFocus,
  onBlur,
  editable = true,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const filled = !!value;
  const hasError = !!error;
  const message = typeof error === 'string' ? error : helperText;

  // 시안: 비어 있으면 연한 아이콘, 입력·포커스·에러면 진한 아이콘
  const iconColor = filled || focused || hasError ? Palette.iconDefault : Palette.iconPlaceholder;

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        style={[
          styles.field,
          focused && styles.focused,
          hasError && styles.error,
          !editable && styles.disabled,
        ]}
      >
        {icon && <Icon name={icon} size={20} color={iconColor} />}
        <TextInput
          ref={ref}
          {...rest}
          value={value}
          editable={editable}
          secureTextEntry={secure && hidden}
          placeholderTextColor={Palette.textTertiary}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          aria-invalid={hasError}
          style={[styles.input, filled ? styles.inputFilled : styles.inputEmpty]}
        />
        {secure && (
          <Pressable
            hitSlop={10}
            onPress={() => setHidden((h) => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
          >
            <Icon name={hidden ? 'eye' : 'eye-closed'} size={18} color={Palette.iconDefault} />
          </Pressable>
        )}
      </View>
      {!!message && (
        <Text style={[styles.message, hasError ? styles.messageError : styles.messageHelper]}>{message}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch', gap: Spacing.sm },
  field: {
    height: 53,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: 18,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.borderDefault,
    backgroundColor: Palette.bgCanvas,
  },
  focused: { borderColor: Palette.borderBrand },
  error: { borderColor: Palette.borderBrand, backgroundColor: Palette.bgBrandTint },
  disabled: { opacity: 0.45 },
  input: {
    flex: 1,
    padding: 0,
    outlineWidth: 0, // 웹 기본 포커스 테두리 제거
  },
  inputEmpty: { ...Typography.body14Regular, color: Palette.textValue },
  inputFilled: { ...Typography.body14Medium, color: Palette.textValue },
  message: { ...Typography.caption11Medium, alignSelf: 'flex-end' },
  messageHelper: { color: Palette.textSecondary },
  messageError: { color: Palette.textBrand },
});
