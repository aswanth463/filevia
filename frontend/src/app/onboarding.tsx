import React, { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { OnboardingIllustration } from '@/components/OnboardingIllustration';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { useResponsive } from '@/hooks/useResponsive';

interface OnboardingSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
  variant: 'services' | 'vault' | 'tracking';
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'slide-1',
    badge: 'STEP 1 OF 3 · PUBLIC SERVICES',
    title: 'All Government Services in One Place',
    description:
      'Apply for passports, tax filings, business licenses, and health cards from a single unified citizen portal.',
    variant: 'services',
  },
  {
    id: 'slide-2',
    badge: 'STEP 2 OF 3 · DOCUMENT VAULT',
    title: 'Verified Citizen Document Vault',
    description:
      'Upload, organize, and star your official IDs and certificates with encrypted storage ready whenever agencies need them.',
    variant: 'vault',
  },
  {
    id: 'slide-3',
    badge: 'STEP 3 OF 3 · LIVE TRACKING',
    title: 'Real-Time Application Tracking',
    description:
      'Monitor every request from submission to approval and download instant digital receipts without waiting in line.',
    variant: 'tracking',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { horizontalPadding } = useResponsive();
  const [step, setStep] = useState(0);

  const current = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  const goToDashboard = () => {
    router.replace('/(tabs)');
  };

  const handleNext = () => {
    if (isLast) {
      goToDashboard();
    } else {
      setStep((prev) => prev + 1);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={[styles.container, { paddingHorizontal: horizontalPadding }]}>
        {/* Top Bar with Skip */}
        <View style={styles.topBar}>
          <View style={styles.brandChip}>
            <Ionicons name="shield-checkmark" size={16} color={GovColors.navy900} />
            <Text style={styles.brandText}>Filevia</Text>
          </View>

          <Pressable onPress={goToDashboard} hitSlop={8} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        {/* Slide Content Card */}
        <View style={styles.card}>
          <View style={styles.illustrationWrap}>
            <OnboardingIllustration variant={current.variant} />
          </View>

          <View style={styles.badgePill}>
            <Text style={styles.badgeText}>{current.badge}</Text>
          </View>

          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.description}>{current.description}</Text>

          {/* Pagination Dots */}
          <View style={styles.dotsRow}>
            {SLIDES.map((slide, index) => {
              const active = index === step;
              return (
                <Pressable
                  key={slide.id}
                  onPress={() => setStep(index)}
                  style={[styles.dot, active && styles.dotActive]}
                />
              );
            })}
          </View>
        </View>

        {/* Bottom Navigation */}
        <View style={styles.footer}>
          {step > 0 ? (
            <Pressable
              onPress={() => setStep((prev) => prev - 1)}
              style={styles.backBtn}>
              <Ionicons name="arrow-back" size={18} color={GovColors.navy900} />
              <Text style={styles.backText}>Back</Text>
            </Pressable>
          ) : (
            <View />
          )}

          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [styles.nextBtn, pressed && styles.nextBtnPressed]}>
            <Text style={styles.nextText}>{isLast ? 'Go to Dashboard' : 'Next'}</Text>
            <Ionicons
              name={isLast ? 'checkmark-circle-outline' : 'arrow-forward'}
              size={18}
              color={GovColors.white}
            />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: GovColors.surface,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: GovColors.white,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  brandText: {
    fontSize: 14,
    fontWeight: '800',
    color: GovColors.navy900,
  },
  skipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.navy800,
  },
  card: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    borderWidth: 1,
    borderColor: GovColors.border,
    padding: 24,
    alignItems: 'center',
    shadowColor: GovColors.navy950,
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  illustrationWrap: {
    marginBottom: 18,
  },
  badgePill: {
    backgroundColor: GovColors.navy100,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: GovRadius.pill,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: GovColors.navy900,
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: GovColors.textPrimary,
    textAlign: 'center',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: GovColors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 22,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GovColors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: GovColors.navy900,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: GovRadius.md,
    backgroundColor: GovColors.white,
    borderWidth: 1,
    borderColor: GovColors.border,
  },
  backText: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.md,
    paddingHorizontal: 22,
    paddingVertical: 14,
  },
  nextBtnPressed: {
    backgroundColor: GovColors.navy800,
  },
  nextText: {
    fontSize: 15,
    fontWeight: '700',
    color: GovColors.white,
  },
});
