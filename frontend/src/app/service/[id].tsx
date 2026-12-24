import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { GOV_SERVICES } from '@/data/govServices';
import { useResponsive } from '@/hooks/useResponsive';

export default function ServiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const service = GOV_SERVICES.find((item) => item.id === id);

  if (!service) {
    return (
      <View style={styles.center}>
        <Text style={styles.missing}>Government service not found.</Text>
      </View>
    );
  }

  const handleStartApplication = () => {
    Alert.alert(
      'Application Started',
      `Your ${service.title} request has been initialized. Upload required documents in your Citizen Vault.`,
      [
        { text: 'Open Vault', onPress: () => router.push('/(tabs)/starred') },
        { text: 'OK' },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.maxWidthWrap}>
        <View style={styles.heroCard}>
          <View style={styles.iconBadge}>
            <Ionicons name={service.icon} size={30} color={GovColors.navy900} />
          </View>
          <Text style={styles.dept}>{service.department}</Text>
          <Text style={styles.title}>{service.title}</Text>
          <Text style={styles.description}>{service.description}</Text>

          <View style={styles.metaStrip}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>PROCESSING TIME</Text>
              <Text style={styles.metaValue}>{service.processingTime}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>SERVICE FEE</Text>
              <Text style={styles.metaValue}>{service.fee}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Required Documents</Text>
          {service.requirements.map((req) => (
            <View key={req} style={styles.reqRow}>
              <Ionicons name="checkmark-circle" size={18} color={GovColors.navy900} />
              <Text style={styles.reqText}>{req}</Text>
            </View>
          ))}
        </View>

        <Pressable onPress={handleStartApplication} style={styles.applyBtn}>
          <Ionicons name="document-attach-outline" size={20} color={GovColors.white} />
          <Text style={styles.applyBtnText}>Start Online Application</Text>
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
    paddingTop: 16,
    paddingBottom: 32,
  },
  maxWidthWrap: {
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
    gap: 14,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missing: {
    fontSize: 15,
    color: GovColors.textSecondary,
  },
  heroCard: {
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.lg,
    padding: 20,
  },
  iconBadge: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: GovColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  dept: {
    fontSize: 12,
    fontWeight: '700',
    color: '#CBD5E1',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: GovColors.white,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#E2E8F0',
    lineHeight: 20,
    marginBottom: 16,
  },
  metaStrip: {
    flexDirection: 'row',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: 14,
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.7,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.white,
    marginTop: 2,
  },
  card: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: GovColors.border,
    gap: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
    marginBottom: 4,
  },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reqText: {
    flex: 1,
    fontSize: 14,
    color: GovColors.textSecondary,
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.md,
    paddingVertical: 15,
  },
  applyBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: GovColors.white,
  },
});
