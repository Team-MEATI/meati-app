import { Image, type ImageSource } from 'expo-image';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { AuthColors } from '@/constants/auth-theme';
import { FontFamily } from '@/constants/theme';

type Props = {
  label: string;
  onPress: () => void;
  /** primary: 주황 채움 / outline: 흰 배경 소셜·게스트 버튼 */
  variant?: 'primary' | 'outline';
  icon?: ImageSource;
  iconSize?: { width: number; height: number };
  loading?: boolean;
  disabled?: boolean;
};

export function AuthButton({ label, onPress, variant = 'primary', icon, iconSize, loading, disabled }: Props) {
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        primary ? styles.primary : styles.outline,
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={primary ? AuthColors.white : AuthColors.ink} />
      ) : (
        <>
          {icon && <Image source={icon} contentFit="contain" style={iconSize ?? styles.icon} />}
          <Text style={[styles.label, primary ? styles.primaryLabel : styles.outlineLabel]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 49,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    alignSelf: 'stretch',
  },
  primary: { borderRadius: 28, paddingHorizontal: 24, backgroundColor: AuthColors.primary },
  outline: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: AuthColors.fieldBorderStrong,
    backgroundColor: AuthColors.white,
    boxShadow: '0px 4px 8.4px 0px #00000008',
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  icon: { width: 20, height: 20 },
  label: { letterSpacing: -0.21 },
  primaryLabel: { fontSize: 16, lineHeight: 20.5, fontFamily: FontFamily.medium, color: AuthColors.white },
  outlineLabel: { fontSize: 14, lineHeight: 18, fontFamily: FontFamily.medium, color: AuthColors.ink },
});
