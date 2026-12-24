import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FileviaLogo } from '@/components/FileviaLogo';
import { GovColors, GovRadius } from '@/constants/govTheme';

export default function SplashScreenView() {
  const router = useRouter();

  const logoScale = useRef(new Animated.Value(0.82)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslate = useRef(new Animated.Value(14)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.38)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animation for logo and text
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(textTranslate, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Pulsing halo ring around the document logo
    const pulseLoop = Animated.loop(
      Animated.parallel([
        Animated.timing(pulseScale, {
          toValue: 1.45,
          duration: 1400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseOpacity, {
          toValue: 0,
          duration: 1400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    // Smooth loading bar fill
    Animated.timing(progressWidth, {
      toValue: 1,
      duration: 2400,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start();

    const timer = setTimeout(() => {
      router.replace('/welcome');
    }, 2600);

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
    };
  }, [logoOpacity, logoScale, progressWidth, pulseOpacity, pulseScale, router, textOpacity, textTranslate]);

  const barWidth = progressWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['8%', '100%'],
  });

  return (
    <View style={styles.container}>
      {/* Subtle decorative navy rings */}
      <View style={styles.bgRingOuter} />
      <View style={styles.bgRingInner} />

      <View style={styles.centerContent}>
        <View style={styles.logoStage}>
          <Animated.View
            style={[
              styles.pulseHalo,
              {
                opacity: pulseOpacity,
                transform: [{ scale: pulseScale }],
              },
            ]}
          />
          <Animated.View
            style={{
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            }}>
            <FileviaLogo size="lg" />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.textBlock,
            {
              opacity: textOpacity,
              transform: [{ translateY: textTranslate }],
            },
          ]}>
          <Text style={styles.brand}>Filevia</Text>
          <Text style={styles.tagline}>Government Documents made simple</Text>
        </Animated.View>
      </View>

      <View style={styles.loaderArea}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: barWidth }]} />
        </View>
        <Text style={styles.loadingText}>Securing citizen portal...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GovColors.navy900,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 64,
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  bgRingOuter: {
    position: 'absolute',
    width: 460,
    height: 460,
    borderRadius: 230,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    top: -120,
    right: -140,
  },
  bgRingInner: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    bottom: -110,
    left: -120,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  pulseHalo: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 34,
    backgroundColor: GovColors.white,
  },
  textBlock: {
    alignItems: 'center',
  },
  brand: {
    fontSize: 36,
    fontWeight: '800',
    color: GovColors.white,
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 15,
    fontWeight: '600',
    color: '#DBEAFE',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  loaderArea: {
    width: '100%',
    maxWidth: 260,
    alignItems: 'center',
    gap: 10,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: GovRadius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.pill,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#CBD5E1',
  },
});
