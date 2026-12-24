import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { OFFICIAL_DOCUMENTS } from '@/data/officialDocuments';
import { useResponsive } from '@/hooks/useResponsive';

export default function OfficialDocumentDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const doc = OFFICIAL_DOCUMENTS.find((item) => item.slug === slug);

  if (!doc) {
    return (
      <View style={styles.center}>
        <Text style={styles.missing}>Official document guide not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.maxWidthWrap}>
        {/* Navy Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.iconBadge}>
              <Ionicons name={doc.icon} size={28} color={GovColors.navy900} />
            </View>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryText}>{doc.category}</Text>
            </View>
          </View>

          <Text style={styles.authority}>{doc.authority}</Text>
          <Text style={styles.title}>{doc.name}</Text>
          <Text style={styles.description}>{doc.description}</Text>

          <View style={styles.metaStrip}>
            <View style={styles.metaCol}>
              <Text style={styles.metaLabel}>PROCESSING TIME</Text>
              <Text style={styles.metaValue}>{doc.processingTime}</Text>
            </View>
            <View style={styles.metaCol}>
              <Text style={styles.metaLabel}>OFFICIAL FEE</Text>
              <Text style={styles.metaValue}>{doc.fee}</Text>
            </View>
          </View>
        </View>

        {/* Official Reference Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Official Reference</Text>
          <View style={styles.refBox}>
            <Ionicons name="document-text-outline" size={18} color={GovColors.navy900} />
            <Text style={styles.refCode}>{doc.referenceCode}</Text>
          </View>

          <Pressable
            onPress={() => Linking.openURL(doc.officialUrl)}
            style={styles.portalLinkRow}>
            <Ionicons name="globe-outline" size={18} color={GovColors.navy800} />
            <Text style={styles.portalUrl}>{doc.officialUrl}</Text>
            <Ionicons name="open-outline" size={16} color={GovColors.navy800} />
          </Pressable>
        </View>

        {/* Highlights */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Key Features</Text>
          {doc.highlights.map((item) => (
            <View key={item} style={styles.listRow}>
              <Ionicons name="shield-checkmark" size={17} color={GovColors.navy900} />
              <Text style={styles.listText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Required Documents */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Required Supporting Documents</Text>
          {doc.requiredDocs.map((req) => (
            <View key={req} style={styles.listRow}>
              <Ionicons name="checkmark-circle" size={17} color={GovColors.success} />
              <Text style={styles.listText}>{req}</Text>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => router.push('/(tabs)/starred')}
            style={styles.primaryBtn}>
            <Ionicons name="cloud-upload-outline" size={19} color={GovColors.white} />
            <Text style={styles.primaryBtnText}>Store in Citizen Vault</Text>
          </Pressable>

          <Pressable
            onPress={() => Linking.openURL(doc.officialUrl)}
            style={styles.secondaryBtn}>
            <Ionicons name="open-outline" size={19} color={GovColors.navy900} />
            <Text style={styles.secondaryBtnText}>Visit Official Portal</Text>
          </Pressable>
        </View>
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
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  iconBadge: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: GovColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPill: {
    backgroundColor: GovColors.navy800,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: GovRadius.pill,
  },
  categoryText: {
    color: GovColors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  authority: {
    fontSize: 12,
    fontWeight: '700',
    color: '#93C5FD',
    marginBottom: 4,
  },
  title: {
    fontSize: 23,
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
  metaCol: {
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
    marginBottom: 2,
  },
  refBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: GovColors.navy50,
    padding: 12,
    borderRadius: GovRadius.sm,
  },
  refCode: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  portalLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
  },
  portalUrl: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: GovColors.navy800,
    textDecorationLine: 'underline',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    color: GovColors.textSecondary,
    lineHeight: 20,
  },
  actionsRow: {
    gap: 10,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.md,
    paddingVertical: 15,
  },
  primaryBtnText: {
    fontSize: 15,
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
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.navy900,
  },
});
