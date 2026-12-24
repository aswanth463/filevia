import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  SavedComparison,
  deleteComparison,
  fetchComparisons,
  saveComparison,
} from '@/api/client';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { OFFICIAL_DOCUMENTS } from '@/data/officialDocuments';
import { useResponsive } from '@/hooks/useResponsive';
import { formatDate } from '@/utils/format';

export default function DocumentCompareScreen() {
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const [docASlug, setDocASlug] = useState('aadhaar');
  const [docBSlug, setDocBSlug] = useState('pan');
  const [saving, setSaving] = useState(false);
  const [savedList, setSavedList] = useState<SavedComparison[]>([]);

  const docA = useMemo(
    () => OFFICIAL_DOCUMENTS.find((d) => d.slug === docASlug) || OFFICIAL_DOCUMENTS[0],
    [docASlug]
  );
  const docB = useMemo(
    () => OFFICIAL_DOCUMENTS.find((d) => d.slug === docBSlug) || OFFICIAL_DOCUMENTS[1],
    [docBSlug]
  );

  const loadSaved = useCallback(async () => {
    try {
      const items = await fetchComparisons();
      setSavedList(items);
    } catch {
      // Offline fallback
    }
  }, []);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const comparisonRows = useMemo(
    () => [
      {
        label: 'Category',
        valA: docA.category,
        valB: docB.category,
      },
      {
        label: 'Issuing Authority',
        valA: docA.authority,
        valB: docB.authority,
      },
      {
        label: 'Processing Time',
        valA: docA.processingTime,
        valB: docB.processingTime,
      },
      {
        label: 'Official Fee',
        valA: docA.fee,
        valB: docB.fee,
      },
      {
        label: 'Official Reference',
        valA: docA.referenceCode,
        valB: docB.referenceCode,
      },
      {
        label: 'Primary Purpose',
        valA: docA.purpose,
        valB: docB.purpose,
      },
      {
        label: 'Required Docs',
        valA: `${docA.requiredDocs.length} items (${docA.requiredDocs[0]})`,
        valB: `${docB.requiredDocs.length} items (${docB.requiredDocs[0]})`,
      },
      {
        label: 'Naming Example',
        valA: docA.namingExamples[0],
        valB: docB.namingExamples[0],
      },
    ],
    [docA, docB]
  );

  const handleSwap = () => {
    setDocASlug(docBSlug);
    setDocBSlug(docASlug);
  };

  const handleSaveComparison = async () => {
    if (docA.slug === docB.slug) {
      Alert.alert('Select Two Different Documents', 'Choose two different documents to compare.');
      return;
    }
    try {
      setSaving(true);
      const saved = await saveComparison({
        docASlug: docA.slug,
        docAName: docA.shortName,
        docBSlug: docB.slug,
        docBName: docB.shortName,
      });
      setSavedList((prev) => [saved, ...prev]);
      Alert.alert('Comparison Saved', `${docA.shortName} vs ${docB.shortName} saved.`);
    } catch (err) {
      Alert.alert('Save Failed', err instanceof Error ? err.message : 'Unable to save comparison');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      const updated = await deleteComparison(id);
      setSavedList(updated);
    } catch {
      // Ignore error
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.maxWidthWrap}>
        {/* Header Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroIcon}>
              <Ionicons name="git-compare-outline" size={22} color={GovColors.navy900} />
            </View>
            <Pressable onPress={handleSwap} style={styles.swapBtn}>
              <Ionicons name="swap-horizontal" size={16} color={GovColors.white} />
              <Text style={styles.swapText}>Swap</Text>
            </Pressable>
          </View>
          <Text style={styles.heroTitle}>Compare Government Documents</Text>
          <Text style={styles.heroSub}>
            Select any two official documents to view their requirements, fees, processing times,
            and purposes side by side.
          </Text>
        </View>

        {/* Two Document Selectors */}
        <View style={styles.selectorsCard}>
          <Text style={styles.selectorHeading}>Document A</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
            style={styles.chipScroll}>
            {OFFICIAL_DOCUMENTS.map((doc) => {
              const active = doc.slug === docASlug;
              return (
                <Pressable
                  key={`a-${doc.slug}`}
                  onPress={() => setDocASlug(doc.slug)}
                  style={[styles.chip, active && styles.chipActive]}>
                  <Ionicons
                    name={doc.icon}
                    size={14}
                    color={active ? GovColors.white : GovColors.navy900}
                  />
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {doc.shortName}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.selectorHeading}>Document B</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}>
            {OFFICIAL_DOCUMENTS.map((doc) => {
              const active = doc.slug === docBSlug;
              return (
                <Pressable
                  key={`b-${doc.slug}`}
                  onPress={() => setDocBSlug(doc.slug)}
                  style={[styles.chip, active && styles.chipActive]}>
                  <Ionicons
                    name={doc.icon}
                    size={14}
                    color={active ? GovColors.white : GovColors.navy900}
                  />
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {doc.shortName}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Side-by-Side Comparison Table */}
        <View style={styles.tableCard}>
          <View style={styles.tableHeader}>
            <View style={styles.attrCol}>
              <Text style={styles.tableHeaderText}>Attribute</Text>
            </View>
            <Pressable
              onPress={() => router.push(`/document/${docA.slug}`)}
              style={styles.docCol}>
              <Text style={styles.tableHeaderDoc}>{docA.shortName}</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push(`/document/${docB.slug}`)}
              style={styles.docCol}>
              <Text style={styles.tableHeaderDoc}>{docB.shortName}</Text>
            </Pressable>
          </View>

          {comparisonRows.map((row, index) => {
            const isDifferent = row.valA !== row.valB;
            return (
              <View
                key={row.label}
                style={[styles.tableRow, index % 2 === 1 && styles.tableRowAlt]}>
                <View style={styles.attrCol}>
                  <Text style={styles.attrLabel}>{row.label}</Text>
                  {isDifferent && <Text style={styles.diffTag}>Differs</Text>}
                </View>
                <View style={styles.docCol}>
                  <Text style={styles.cellText}>{row.valA}</Text>
                </View>
                <View style={styles.docCol}>
                  <Text style={styles.cellText}>{row.valB}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Save Comparison Button */}
        <Pressable
          onPress={handleSaveComparison}
          disabled={saving}
          style={styles.saveBtn}>
          {saving ? (
            <ActivityIndicator size="small" color={GovColors.white} />
          ) : (
            <>
              <Ionicons name="bookmark-outline" size={18} color={GovColors.white} />
              <Text style={styles.saveBtnText}>
                Save Comparison ({docA.shortName} vs {docB.shortName})
              </Text>
            </>
          )}
        </Pressable>

        {/* Saved Comparisons History */}
        {savedList.length > 0 && (
          <View style={styles.savedCard}>
            <Text style={styles.savedTitle}>Saved Comparisons ({savedList.length})</Text>
            {savedList.map((item) => (
              <View key={item.id} style={styles.savedRow}>
                <Pressable
                  onPress={() => {
                    setDocASlug(item.docASlug);
                    setDocBSlug(item.docBSlug);
                  }}
                  style={styles.savedInfo}>
                  <Text style={styles.savedNames}>
                    {item.docAName} vs {item.docBName}
                  </Text>
                  <Text style={styles.savedDate}>Saved {formatDate(item.createdAt)}</Text>
                </Pressable>
                <Pressable onPress={() => handleDeleteSaved(item.id)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={GovColors.danger} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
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
    maxWidth: 960,
    alignSelf: 'center',
    gap: 14,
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
    marginBottom: 12,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: GovColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: GovColors.navy800,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: GovRadius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  swapText: {
    color: GovColors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: GovColors.white,
    marginBottom: 6,
  },
  heroSub: {
    fontSize: 13,
    color: '#CBD5E1',
    lineHeight: 19,
  },
  selectorsCard: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: GovColors.border,
  },
  selectorHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: GovColors.navy800,
    marginBottom: 8,
  },
  chipScroll: {
    marginBottom: 14,
  },
  chipRow: {
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: GovColors.navy50,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: GovColors.navy900,
    borderColor: GovColors.navy900,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  chipTextActive: {
    color: GovColors.white,
  },
  tableCard: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    borderWidth: 1,
    borderColor: GovColors.border,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: GovColors.navy900,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  tableHeaderText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  tableHeaderDoc: {
    color: GovColors.white,
    fontSize: 13,
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: GovColors.border,
  },
  tableRowAlt: {
    backgroundColor: GovColors.navy50,
  },
  attrCol: {
    width: '28%',
    paddingRight: 8,
  },
  docCol: {
    flex: 1,
    paddingHorizontal: 6,
  },
  attrLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  diffTag: {
    marginTop: 3,
    alignSelf: 'flex-start',
    fontSize: 9,
    fontWeight: '700',
    color: GovColors.gold,
    backgroundColor: GovColors.goldBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: GovRadius.pill,
  },
  cellText: {
    fontSize: 12,
    color: GovColors.textSecondary,
    lineHeight: 17,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.md,
    paddingVertical: 15,
  },
  saveBtnText: {
    color: GovColors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  savedCard: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: GovColors.border,
    gap: 8,
  },
  savedTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: GovColors.textPrimary,
    marginBottom: 4,
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: GovColors.navy50,
  },
  savedInfo: {
    flex: 1,
  },
  savedNames: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  savedDate: {
    fontSize: 12,
    color: GovColors.textMuted,
  },
});
