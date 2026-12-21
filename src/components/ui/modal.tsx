import type { ReactNode } from 'react';
import { Modal as RNModal, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Palette, Radius, Spacing, Typography } from '@/constants/theme';

// 하단 시트 모달 (Figma: AU-10 Guest Modal 의 시트 모양을 공통화)
// DS 에 Modal 컴포넌트가 아직 없어 Guest Modal 시안의 값을 토큰으로 옮겨 쓴다.
type Props = {
  visible: boolean;
  /** 닫기 요청 (바깥 영역 탭 · 안드로이드 뒤로가기) */
  onClose: () => void;
  title?: string;
  description?: string;
  /** 시트 아래쪽 버튼 영역 */
  actions?: ReactNode;
  /** 바깥 영역을 눌러 닫을 수 있는지 (기본 true) */
  dismissible?: boolean;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function Modal({ visible, onClose, title, description, actions, dismissible = true, children, style }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {
        if (dismissible) onClose();
      }}
    >
      <View style={styles.root}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={dismissible ? onClose : undefined}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
        <View
          accessibilityViewIsModal
          style={[styles.sheet, { paddingBottom: Spacing.xl + Math.max(insets.bottom, Spacing.lg) }, style]}
        >
          <View style={styles.grabber} />
          {(title || description) && (
            <View style={styles.header}>
              {!!title && (
                <Text style={styles.title} accessibilityRole="header">
                  {title}
                </Text>
              )}
              {!!description && <Text style={styles.description}>{description}</Text>}
            </View>
          )}
          {children}
          {actions && <View style={styles.actions}>{actions}</View>}
        </View>
      </View>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: Palette.bgOverlay },
  sheet: {
    gap: Spacing.xl,
    paddingTop: 14,
    paddingHorizontal: 20,
    borderTopLeftRadius: Radius.sheet,
    borderTopRightRadius: Radius.sheet,
    backgroundColor: Palette.bgCanvas,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: Radius.full,
    backgroundColor: Palette.bgDisabled,
  },
  header: { gap: Spacing.xxs },
  title: { ...Typography.heading18Bold, color: Palette.textPrimary },
  description: { ...Typography.body13Regular, color: Palette.textSecondary },
  actions: { gap: Spacing.md },
});
