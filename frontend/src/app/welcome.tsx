import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FileviaLogo } from '@/components/FileviaLogo';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { useResponsive } from '@/hooks/useResponsive';

const HIGHLIGHTS = [
  {
    icon: 'shield-checkmark-outline' as const,
    title: 'Official Services Directory',
    description: 'Browse passports, tax filings, health cards, and civil certificates in one place.',
  },
  {
    icon: 'folder-open-outline' as const,
    title: 'Verified Document Vault',
    description: 'Upload, organize, and access your important government PDFs and IDs anytime.',
  },
  {
    icon: 'pulse-outline' as const,
    title: 'Live Application Tracking',
    description: 'Monitor submission status and receive instant digital receipts.',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.maxWidthWrap}>
        {/* Navy Welcome Header */}
        <View style={styles.heroBanner}>
          <FileviaLogo size="md" />
          <View style={styles.heroText}>
            <Text style={styles.badge}>WELCOME TO FILEVIA</Text>
            <Text style={styles.title}>Government Documents made simple</Text>
            <Text style={styles.subtitle}>
              Your unified digital portal for public services, verified certificates, and secure
              citizen records.
            </Text>
          </View>
        </View>

        {/* Feature Cards */}
        <View style={styles.cardsList}>
          {HIGHLIGHTS.map((item) => (
            <View key={item.title} style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Ionicons name={item.icon} size={22} color={GovColors.navy900} />
              </View>
              <View style={styles.featureBody}>
                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureDesc}>{item.description}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Primary CTA */}
        <Pressable
          onPress={() => router.replace('/(tabs)')}
          style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaBtnPressed]}>
          <Text style={styles.ctaText}>Enter Citizen Portal</Text>
          <Ionicons name="arrow-forward" size={19} color={GovColors.white} />
        </Pressable>

        <Pressable
          onPress={() => router.replace('/(tabs)/starred')}
          style={styles.secondaryBtn}>
          <Ionicons name="cloud-upload-outline" size={18} color={GovColors.navy900} />
          <Text style={styles.secondaryText}>Go Directly to Document Vault</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: GovColors.surface,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 32,
  },
  maxWidthWrap: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    gap: 16,
  },
  heroBanner: {
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.lg,
    padding: 24,
    gap: 16,
  },
  heroText: {
    gap: 6,
  },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#93C5FD',
    letterSpacing: 1,
  },
  title: {
    fontSize: 25,
    fontWeight: '800',
    color: GovColors.white,
  },
  subtitle: {
    fontSize: 14,
    color: '#E2E8F0',
    lineHeight: 20,
  },
  cardsList: {
    gap: 10,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.md,
    padding: 15,
    borderWidth: 1,
    borderColor: GovColors.border,
    gap: 14,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: GovColors.navy100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureBody: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: GovColors.textPrimary,
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 13,
    color: GovColors.textSecondary,
    lineHeight: 18,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.md,
    paddingVertical: 16,
    marginTop: 4,
  },
  ctaBtnPressed: {
    backgroundColor: GovColors.navy800,
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.white,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: GovColors.white,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.md,
    paddingVertical: 14,
  },
  secondaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.navy900,
  },
});
