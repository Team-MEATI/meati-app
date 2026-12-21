import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { BouncingDots } from '@/components/bouncing-dots';
import { SplashLogo } from '@/components/splash-logo';
import { FontFamily } from '@/constants/theme';

// Figma: SP-01_Splash_Loading (402 x 874 기준)
const BACKGROUND = '#FF590F';
const LOGO_TOP = '39.19%'; // 342.55 / 874

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.logo}>
        <SplashLogo />
      </View>

      <View style={styles.loader}>
        <BouncingDots />
        <Text style={styles.message}>Firing up the grill...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },
  logo: {
    position: 'absolute',
    top: LOGO_TOP,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  loader: {
    position: 'absolute',
    bottom: 104, // 874 - (736 + 34)
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 10,
  },
  message: {
    textAlign: 'center',
    fontSize: 13,
    fontFamily: FontFamily.medium,
    lineHeight: 15.6,
    letterSpacing: -0.065,
    color: '#FFFFFF',
  },
});
