import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { saveNamedDocument } from '@/api/client';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { OFFICIAL_DOCUMENTS } from '@/data/officialDocuments';
import { useResponsive } from '@/hooks/useResponsive';
import { markDocumentViewed } from '@/utils/recentStore';

export default function OfficialDocumentDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const doc = OFFICIAL_DOCUMENTS.find((item) => item.slug === slug);

  if (!doc) {
    return (
      <View style={styles.center}>
        <Text style={styles.missing}>Official document guide not found.</Text>
      </View>
    );
  }

  const handleSaveToVault = async () => {
    try {
      setSaving(true);
      const created = await saveNamedDocument(doc.namingExamples[0]);
      markDocumentViewed(created.id);
      setSaved(true);
      Alert.alert(
        'Saved to Citizen Vault',
        `${created.name} has been saved to your vault.`,
        [
          { text: 'Open Vault', onPress: () => router.push('/(tabs)/starred') },
          { text: 'OK' },
        ]
      );
    } catch (err) {
      Alert.alert('Save Failed', err instanceof Error ? err.message : 'Unable to save to vault');
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    const message = `${doc.name} (${doc.authority})\nPurpose: ${doc.purpose}\nRecommended Filename: ${doc.namingExamples[0]}\nOfficial Portal: ${doc.officialUrl}`;
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.share) {
          await navigator.share({ title: doc.name, text: message, url: doc.officialUrl });
          return;
        }
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(message);
          Alert.alert('Copied to Share', 'Document guide details copied to clipboard.');
          return;
        }
      }
      await Share.share({ title: doc.name, message });
    } catch {
      // User dismissed share sheet
    }
  };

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

          {/* Save & Share Quick Bar */}
          <View style={styles.heroActions}>
            <Pressable
              onPress={handleSaveToVault}
              disabled={saving}
              style={[styles.heroSaveBtn, saved && styles.heroSavedBtn]}>
              {saving ? (
                <ActivityIndicator size="small" color={GovColors.navy900} />
              ) : (
                <>
                  <Ionicons
                    name={saved ? 'bookmark' : 'bookmark-outline'}
                    size={17}
                    color={GovColors.navy900}
                  />
                  <Text style={styles.heroSaveText}>{saved ? 'Saved in Vault' : 'Save'}</Text>
                </>
              )}
            </Pressable>

            <Pressable onPress={handleShare} style={styles.heroShareBtn}>
              <Ionicons name="share-social-outline" size={17} color={GovColors.white} />
              <Text style={styles.heroShareText}>Share</Text>
            </Pressable>
          </View>
        </View>

        {/* Purpose & Common Uses */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Purpose & Common Uses</Text>
          <Text style={styles.purposeText}>{doc.purpose}</Text>
          {doc.commonUses.map((use) => (
            <View key={use} style={styles.listRow}>
              <Ionicons name="checkmark-done-circle" size={17} color={GovColors.navy900} />
              <Text style={styles.listText}>{use}</Text>
            </View>
          ))}
        </View>

        {/* Naming Examples & Guidance */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Naming Examples & Guidance</Text>
            <Pressable onPress={() => router.push('/naming-helper')}>
              <Text style={styles.helperLink}>Open Helper</Text>
            </Pressable>
          </View>

          {doc.namingExamples.map((example) => (
            <View key={example} style={styles.examplePill}>
              <Ionicons name="document-text-outline" size={16} color={GovColors.navy900} />
              <Text style={styles.exampleCode} selectable>
                {example}
              </Text>
            </View>
          ))}

          <View style={styles.guidanceWrap}>
            {doc.namingGuidance.map((tip) => (
              <View key={tip} style={styles.listRow}>
                <Ionicons name="information-circle-outline" size={17} color={GovColors.navy800} />
                <Text style={styles.listText}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Verified Official Website Links */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Verified Official Website Links</Text>
          <View style={styles.refBox}>
            <Ionicons name="shield-checkmark" size={17} color={GovColors.success} />
            <Text style={styles.refCode}>Reference: {doc.referenceCode}</Text>
          </View>

          {doc.verifiedLinks.map((link) => (
            <Pressable
              key={link.url}
              onPress={() => Linking.openURL(link.url)}
              style={styles.verifiedLinkCard}>
              <View style={styles.verifiedLinkInfo}>
                <View style={styles.verifiedBadge}>
                  <Ionicons name="shield-checkmark" size={12} color={GovColors.success} />
                  <Text style={styles.verifiedBadgeText}>{link.badge}</Text>
                </View>
                <Text style={styles.verifiedLabel}>{link.label}</Text>
                <Text style={styles.portalUrl}>{link.url}</Text>
              </View>
              <Ionicons name="open-outline" size={18} color={GovColors.navy900} />
            </Pressable>
          ))}
        </View>

        {/* Required Supporting Documents */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Required Supporting Documents</Text>
          {doc.requiredDocs.map((req) => (
            <View key={req} style={styles.listRow}>
              <Ionicons name="checkmark-circle" size={17} color={GovColors.success} />
              <Text style={styles.listText}>{req}</Text>
            </View>
          ))}
        </View>

        {/* Bottom Actions */}
        <View style={styles.actionsRow}>
          <Pressable onPress={handleSaveToVault} disabled={saving} style={styles.primaryBtn}>
            <Ionicons name="cloud-upload-outline" size={19} color={GovColors.white} />
            <Text style={styles.primaryBtnText}>
              {saved ? 'Saved to Citizen Vault' : 'Save Template to Vault'}
            </Text>
          </Pressable>

          <Pressable onPress={handleShare} style={styles.secondaryBtn}>
            <Ionicons name="share-outline" size={19} color={GovColors.navy900} />
            <Text style={styles.secondaryBtnText}>Share Document Guide</Text>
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
    paddingBottom: 36,
  },
  maxWidthWrap: {
    width: '100%',
    maxWidth: 840,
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
    marginBottom: 16,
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
  heroActions: {
    flexDirection: 'row',
    gap: 10,
  },
  heroSaveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.sm,
    paddingVertical: 10,
  },
  heroSavedBtn: {
    backgroundColor: GovColors.successBg,
  },
  heroSaveText: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  heroShareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: GovColors.navy800,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: GovRadius.sm,
    paddingVertical: 10,
  },
  heroShareText: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.white,
  },
  card: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: GovColors.border,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  helperLink: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.navy800,
  },
  purposeText: {
    fontSize: 14,
    color: GovColors.textSecondary,
    lineHeight: 20,
    marginBottom: 4,
  },
  examplePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: GovColors.navy50,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.sm,
    padding: 11,
  },
  exampleCode: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  guidanceWrap: {
    gap: 8,
    marginTop: 4,
  },
  refBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: GovColors.successBg,
    padding: 10,
    borderRadius: GovRadius.sm,
  },
  refCode: {
    fontSize: 12,
    fontWeight: '700',
    color: GovColors.success,
  },
  verifiedLinkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GovColors.navy50,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.md,
    padding: 12,
    gap: 10,
  },
  verifiedLinkInfo: {
    flex: 1,
    gap: 3,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: GovColors.successBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: GovRadius.pill,
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: GovColors.success,
  },
  verifiedLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  portalUrl: {
    fontSize: 12,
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
