import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { Palette, Radius, Shadow, Spacing, Typography } from '@/constants/theme';

import { Icon, type IconName } from './icon';

// Figma: DS / Button (Style × Size × State)
export type ButtonVariant = 'primary' | 'secondary' | 'dark';
export type ButtonSize = 'large' | 'small';

type Props = {
  label: string;
  onPress?: () => void;
  /** primary: 주황 CTA / secondary: 흰 외곽선(소셜·게스트) / dark: 마룬 */
  variant?: ButtonVariant;
  /** large: 높이 49 · 가로 꽉 채움 / small: 높이 32 알약 */
  size?: ButtonSize;
  /** 라벨 앞 아이콘. 이름을 주면 DS 아이콘, ReactNode 를 주면 그대로 그린다 */
  icon?: IconName | ReactNode;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'large',
  icon,
  disabled,
  loading,
  style,
  accessibilityLabel,
}: Props) {
  const inactive = disabled || loading;
  const secondary = variant === 'secondary';
  // 시안: primary·dark 는 비활성이면 회색 채움, secondary 는 투명도 45%
  const filledDisabled = disabled && !secondary;
  const contentColor = secondary ? Palette.textPrimary : Palette.textOnBrand;
  const iconSize = size === 'large' ? 20 : 16;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={({ pressed }) => [
        styles.base,
        size === 'large' ? styles.large : styles.small,
        size === 'large' && (secondary ? styles.radiusSecondary : styles.radiusFilled),
        variantStyles[variant],
        filledDisabled && styles.filledDisabled,
        disabled && secondary && styles.secondaryDisabled,
        pressed && !inactive && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <>
          {typeof icon === 'string' ? <Icon name={icon as IconName} size={iconSize} color={contentColor} /> : icon}
          <Text style={[styles.label, { color: contentColor }]} numberOfLines={1}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const variantStyles = StyleSheet.create({
  primary: { backgroundColor: Palette.bgBrand },
  secondary: {
    backgroundColor: Palette.bgCanvas,
    borderWidth: 1,
    borderColor: Palette.borderDefault,
    boxShadow: Shadow.soft,
  },
  dark: { backgroundColor: Palette.bgMaroon },
});

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  large: { height: 49, alignSelf: 'stretch', paddingHorizontal: Spacing.xl },
  small: { height: 32, alignSelf: 'flex-start', paddingHorizontal: Spacing.lg, borderRadius: Radius.full },
  radiusFilled: { borderRadius: Radius.xxl },
  radiusSecondary: { borderRadius: Radius.xl },
  filledDisabled: { backgroundColor: Palette.bgDisabled },
  secondaryDisabled: { opacity: 0.45 },
  pressed: { opacity: 0.85 },
  label: Typography.body13Medium,
});
