import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { AuthColors } from '@/constants/auth-theme';
import { FontFamily } from '@/constants/theme';

const CHECK = require('../../../assets/images/auth/icon-check.svg');

export const PASSWORD_RULES = [
  { key: 'length', label: '8+ characters', test: (v: string) => v.length >= 8 },
  { key: 'upper', label: '1 uppercase', test: (v: string) => /[A-Z]/.test(v) },
  { key: 'number', label: '1 number', test: (v: string) => /\d/.test(v) },
  { key: 'symbol', label: '1 symbol', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const;

export function isPasswordValid(value: string) {
  return PASSWORD_RULES.every((r) => r.test(value));
}

/** 비밀번호 조건 칩 4개 (충족하면 초록, 아니면 회색) */
export function PasswordRules({ value }: { value: string }) {
  return (
    <View style={styles.row}>
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(value);
        return (
          <View key={rule.key} style={[styles.chip, ok && styles.chipOk]}>
            <Image
              source={CHECK}
              contentFit="contain"
              style={styles.check}
              tintColor={ok ? AuthColors.success : AuthColors.ruleText}
            />
            <Text style={[styles.label, ok && styles.labelOk]}>{rule.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    height: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.8,
    paddingHorizontal: 7.7,
    borderRadius: 96,
    backgroundColor: AuthColors.ruleBackground,
  },
  chipOk: { backgroundColor: AuthColors.successBackground },
  check: { width: 8.9, height: 8.9 },
  label: { fontSize: 8.6, lineHeight: 10.3, fontFamily: FontFamily.semiBold, letterSpacing: -0.043, color: AuthColors.ruleText },
  labelOk: { color: AuthColors.success },
});
