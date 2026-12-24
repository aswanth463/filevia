import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { saveNamedDocument } from '@/api/client';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { useResponsive } from '@/hooks/useResponsive';
import {
  DOC_TYPE_OPTIONS,
  NAMING_EXAMPLES,
  generateStandardizedNames,
} from '@/utils/docNaming';
import { markDocumentViewed } from '@/utils/recentStore';

const EXTENSIONS = ['pdf', 'jpg', 'png'] as const;

export default function DocumentNamingHelperScreen() {
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const [rawName, setRawName] = useState('e-Aadhaar Front');
  const [docType, setDocType] = useState<string>('AADHAAR');
  const [ownerName, setOwnerName] = useState('Arjun Sharma');
  const [year, setYear] = useState('2026');
  const [extension, setExtension] = useState<string>('pdf');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const suggestions = useMemo(
    () =>
      generateStandardizedNames({
        rawName,
        docType,
        ownerName,
        year,
        extension,
      }),
    [rawName, docType, ownerName, year, extension]
  );

  const handleCopy = async (id: string, filename: string) => {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(filename);
      }
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      Alert.alert('Filename Ready', filename);
    }
  };

  const handleSave = async (id: string, filename: string) => {
    try {
      setSavingId(id);
      const created = await saveNamedDocument(filename);
      markDocumentViewed(created.id);
      setSavedIds((prev) => ({ ...prev, [id]: true }));
      Alert.alert('Saved to Vault', `${created.name} was saved to your Citizen Document Vault.`, [
        { text: 'View in Vault', onPress: () => router.push('/(tabs)/starred') },
        { text: 'OK' },
      ]);
    } catch (err) {
      Alert.alert('Save Failed', err instanceof Error ? err.message : 'Could not save document');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.maxWidthWrap}>
        {/* Navy Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.heroIcon}>
              <Ionicons name="sparkles" size={22} color={GovColors.navy900} />
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>NAMING STANDARDIZER</Text>
            </View>
          </View>
          <Text style={styles.heroTitle}>Government Document Naming Helper</Text>
          <Text style={styles.heroSub}>
            Enter your document details below to generate clean, portal-ready filenames that pass
            government uploads and stay organized.
          </Text>
        </View>

        {/* Input Form Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>1. Enter Document Details</Text>

          <Text style={styles.label}>Document Type</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
            style={styles.chipScroll}>
            {DOC_TYPE_OPTIONS.map((opt) => {
              const active = docType === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => setDocType(opt.key)}
                  style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.label}>Document Name / Description</Text>
          <TextInput
            value={rawName}
            onChangeText={setRawName}
            placeholder="e.g. e-Aadhaar Front, Tax Return, Renewal"
            placeholderTextColor={GovColors.textMuted}
            style={styles.input}
          />

          <View style={styles.twoCol}>
            <View style={styles.col}>
              <Text style={styles.label}>Citizen / Owner Name</Text>
              <TextInput
                value={ownerName}
                onChangeText={setOwnerName}
                placeholder="e.g. Arjun Sharma"
                placeholderTextColor={GovColors.textMuted}
                style={styles.input}
              />
            </View>

            <View style={styles.colSmall}>
              <Text style={styles.label}>Year</Text>
              <TextInput
                value={year}
                onChangeText={setYear}
                keyboardType="numeric"
                maxLength={4}
                placeholder="2026"
                placeholderTextColor={GovColors.textMuted}
                style={styles.input}
              />
            </View>
          </View>

          <Text style={styles.label}>File Format</Text>
          <View style={styles.extRow}>
            {EXTENSIONS.map((ext) => {
              const active = extension === ext;
              return (
                <Pressable
                  key={ext}
                  onPress={() => setExtension(ext)}
                  style={[styles.extChip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    .{ext}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Standardized Naming Suggestions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>2. Standardized Naming Suggestions</Text>
          <Text style={styles.sectionCount}>{suggestions.length} formats</Text>
        </View>

        <View style={styles.listGap}>
          {suggestions.map((item) => {
            const isCopied = copiedId === item.id;
            const isSaved = savedIds[item.id];
            const isSaving = savingId === item.id;

            return (
              <View key={item.id} style={styles.suggestionCard}>
                <View style={styles.suggestionTop}>
                  <Text style={styles.suggestionLabel}>{item.label}</Text>
                  {item.recommended && (
                    <View style={styles.recPill}>
                      <Text style={styles.recText}>Recommended</Text>
                    </View>
                  )}
                </View>

                <View style={styles.filenameBox}>
                  <Ionicons name="document-text-outline" size={17} color={GovColors.navy900} />
                  <Text style={styles.filenameText} selectable>
                    {item.filename}
                  </Text>
                </View>

                <Text style={styles.explanation}>{item.explanation}</Text>

                <View style={styles.actionRow}>
                  <Pressable
                    onPress={() => handleCopy(item.id, item.filename)}
                    style={[styles.copyBtn, isCopied && styles.copyBtnDone]}>
                    <Ionicons
                      name={isCopied ? 'checkmark-circle' : 'copy-outline'}
                      size={16}
                      color={isCopied ? GovColors.success : GovColors.navy900}
                    />
                    <Text style={[styles.copyText, isCopied && styles.copyTextDone]}>
                      {isCopied ? 'Copied!' : 'Copy'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handleSave(item.id, item.filename)}
                    disabled={isSaving}
                    style={[styles.saveBtn, isSaved && styles.saveBtnDone]}>
                    {isSaving ? (
                      <ActivityIndicator size="small" color={GovColors.white} />
                    ) : (
                      <>
                        <Ionicons
                          name={isSaved ? 'checkmark-done' : 'bookmark-outline'}
                          size={16}
                          color={GovColors.white}
                        />
                        <Text style={styles.saveText}>
                          {isSaved ? 'Saved to Vault' : 'Save'}
                        </Text>
                      </>
                    )}
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>

        {/* Examples & Explanations */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>3. Examples & Why Standardization Matters</Text>
          <View style={styles.examplesList}>
            {NAMING_EXAMPLES.map((ex) => (
              <View key={ex.good} style={styles.exampleBox}>
                <View style={styles.exampleBadRow}>
                  <Ionicons name="close-circle" size={16} color={GovColors.danger} />
                  <Text style={styles.exampleBad}>{ex.bad}</Text>
                </View>
                <View style={styles.exampleGoodRow}>
                  <Ionicons name="checkmark-circle" size={16} color={GovColors.success} />
                  <Text style={styles.exampleGood}>{ex.good}</Text>
                </View>
                <Text style={styles.exampleReason}>{ex.reason}</Text>
              </View>
            ))}
          </View>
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
    maxWidth: 880,
    alignSelf: 'center',
    gap: 16,
  },
  heroCard: {
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.lg,
    padding: 20,
  },
  heroHeader: {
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
  heroPill: {
    backgroundColor: GovColors.navy800,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: GovRadius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroPillText: {
    color: GovColors.white,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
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
  card: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: GovColors.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: GovColors.navy800,
    marginBottom: 6,
  },
  chipScroll: {
    flexGrow: 0,
    marginBottom: 14,
  },
  chipRow: {
    gap: 8,
  },
  chip: {
    backgroundColor: GovColors.navy50,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.pill,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: GovColors.navy900,
    borderColor: GovColors.navy900,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: GovColors.navy900,
  },
  chipTextActive: {
    color: GovColors.white,
  },
  input: {
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: GovColors.textPrimary,
    marginBottom: 12,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 2,
  },
  colSmall: {
    flex: 1,
  },
  extRow: {
    flexDirection: 'row',
    gap: 8,
  },
  extChip: {
    backgroundColor: GovColors.navy50,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.sm,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: '600',
    color: GovColors.navy800,
  },
  listGap: {
    gap: 12,
  },
  suggestionCard: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: GovColors.border,
    gap: 10,
  },
  suggestionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  suggestionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  recPill: {
    backgroundColor: GovColors.successBg,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: GovRadius.pill,
  },
  recText: {
    fontSize: 11,
    fontWeight: '700',
    color: GovColors.success,
  },
  filenameBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: GovColors.navy50,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.sm,
    padding: 11,
  },
  filenameText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  explanation: {
    fontSize: 12,
    color: GovColors.textSecondary,
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  copyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: GovColors.navy100,
    borderRadius: GovRadius.sm,
    paddingVertical: 10,
  },
  copyBtnDone: {
    backgroundColor: GovColors.successBg,
  },
  copyText: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  copyTextDone: {
    color: GovColors.success,
  },
  saveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.sm,
    paddingVertical: 10,
  },
  saveBtnDone: {
    backgroundColor: GovColors.success,
  },
  saveText: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.white,
  },
  examplesList: {
    gap: 12,
  },
  exampleBox: {
    backgroundColor: GovColors.navy50,
    borderRadius: GovRadius.md,
    padding: 12,
    gap: 5,
  },
  exampleBadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exampleBad: {
    fontSize: 12,
    color: GovColors.danger,
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  exampleGoodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exampleGood: {
    fontSize: 13,
    color: GovColors.success,
    fontWeight: '700',
  },
  exampleReason: {
    fontSize: 12,
    color: GovColors.textSecondary,
    lineHeight: 17,
    marginTop: 2,
  },
});
