import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { Palette, Radius, Spacing, Typography } from '@/constants/theme';

import { Icon, type IconName } from './icon';

/* ----------------------------------------------------------------------------------------------- */
/* Card — 회색 바탕의 둥근 카드 컨테이너 (Option Card · List Option 등의 공통 바탕)                    */
/* ----------------------------------------------------------------------------------------------- */

type CardProps = ViewProps & {
  /** 선택 상태: 옅은 주황 바탕 + 주황 테두리 */
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

export function Card({ selected = false, onPress, disabled, style, children, ...rest }: CardProps) {
  const cardStyle = [styles.card, selected && styles.cardSelected, disabled && styles.disabled, style];
  if (!onPress) {
    return (
      <View {...rest} style={cardStyle}>
        {children}
      </View>
    );
  }
  return (
    <Pressable
      {...rest}
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ selected, disabled: !!disabled }}
      style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

/* ----------------------------------------------------------------------------------------------- */
/* OptionCard — Figma: DS / Option Card. 가로 꽉 찬 단일 선택 카드 (스테이크 굽기 정도)               */
/* ----------------------------------------------------------------------------------------------- */

type OptionCardProps = {
  title: string;
  subtitle?: string;
  icon?: IconName | ReactNode;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function OptionCard({ title, subtitle, icon = 'meat', selected = false, onPress, disabled, style }: OptionCardProps) {
  return (
    <Card
      selected={selected}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled: !!disabled }}
      style={[styles.option, style]}
    >
      {typeof icon === 'string' ? (
        <Icon name={icon as IconName} size={32} color={selected ? Palette.iconBrand : Palette.iconMuted} />
      ) : (
        <View style={styles.iconSlot}>{icon}</View>
      )}
      <View style={styles.text}>
        <Text style={selected ? styles.titleSelected : styles.title} numberOfLines={1}>
          {title}
        </Text>
        {!!subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
      {/* 제목을 가운데 맞추기 위해 아이콘과 같은 폭의 빈 칸 */}
      <View style={styles.iconSlot} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: Palette.bgSubtle,
  },
  cardSelected: { backgroundColor: Palette.bgBrandSoft, borderColor: Palette.borderBrand },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: Spacing.md,
    paddingTop: 13,
    paddingBottom: 14,
    paddingHorizontal: 19,
  },
  iconSlot: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, alignItems: 'center' },
  title: { ...Typography.body14Medium, color: Palette.textPrimary },
  titleSelected: { ...Typography.body14SemiBold, color: Palette.textBrandStrong },
  subtitle: { ...Typography.label9Regular, color: Palette.textSecondary },
});
