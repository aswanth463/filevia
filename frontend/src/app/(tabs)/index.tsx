import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { deleteFile, fetchFiles, updateFile, uploadFile } from '@/api/client';
import { FileRow } from '@/components/FileRow';
import { OfficialDocCard } from '@/components/OfficialDocCard';
import { ServiceCard } from '@/components/ServiceCard';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { GOV_SERVICES, GovService } from '@/data/govServices';
import { OFFICIAL_DOCUMENTS, OfficialDocumentGuide } from '@/data/officialDocuments';
import { useResponsive } from '@/hooks/useResponsive';
import { FileItem } from '@/types/file';
import { markDocumentViewed, sortByRecentlyViewed } from '@/utils/recentStore';

const DOC_CATEGORIES = [
  { key: 'all', label: 'All Docs', icon: 'layers-outline' },
  { key: 'document', label: 'Documents', icon: 'document-text-outline' },
  { key: 'image', label: 'Images', icon: 'image-outline' },
  { key: 'video', label: 'Videos', icon: 'videocam-outline' },
  { key: 'audio', label: 'Audio', icon: 'musical-notes-outline' },
] as const;

const SERVICE_CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'identity', label: 'Identity' },
  { key: 'tax', label: 'Tax' },
  { key: 'certificates', label: 'Certificates' },
  { key: 'health', label: 'Health' },
  { key: 'transport', label: 'Transport' },
] as const;

export default function HomeDashboardScreen() {
  const router = useRouter();
  const { columns, horizontalPadding, isDesktop, isTablet } = useResponsive();

  const [search, setSearch] = useState('');
  const [docCategory, setDocCategory] = useState<string>('all');
  const [serviceCategory, setServiceCategory] = useState<string>('all');
  const [showAllServices, setShowAllServices] = useState(false);

  const [recentDocs, setRecentDocs] = useState<FileItem[]>([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [docsError, setDocsError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadRecentDocs = useCallback(async () => {
    try {
      setDocsError(null);
      const items = await fetchFiles({
        type: 'file',
        category: docCategory,
        search: search.trim() || undefined,
      });
      setRecentDocs(sortByRecentlyViewed(items).slice(0, 5));
    } catch (err) {
      setDocsError(err instanceof Error ? err.message : 'Unable to connect to document server');
    } finally {
      setDocsLoading(false);
      setRefreshing(false);
    }
  }, [docCategory, search]);

  useFocusEffect(
    useCallback(() => {
      loadRecentDocs();
    }, [loadRecentDocs])
  );

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = GOV_SERVICES.filter((service) => {
      const matchesCat = serviceCategory === 'all' || service.category === serviceCategory;
      const matchesQuery =
        !q ||
        service.title.toLowerCase().includes(q) ||
        service.department.toLowerCase().includes(q) ||
        service.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
    return showAllServices || q.length > 0 ? list : list.slice(0, 3);
  }, [search, serviceCategory, showAllServices]);

  const filteredOfficialDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return OFFICIAL_DOCUMENTS;
    return OFFICIAL_DOCUMENTS.filter(
      (doc) =>
        doc.name.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.authority.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q)
    );
  }, [search]);

  const cardWidthStyle = useMemo(() => {
    if (columns === 3) return { width: '32%' as const };
    if (columns === 2) return { width: '48.5%' as const };
    return { width: '100%' as const };
  }, [columns]);

  const handleUploadDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      setUploading(true);
      const created = await uploadFile({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType,
        file: (asset as unknown as { file?: File }).file,
      });
      markDocumentViewed(created.id);
      await loadRecentDocs();
      Alert.alert('Upload Complete', `${created.name} is now stored in your Document Vault.`);
    } catch (err) {
      Alert.alert('Upload Failed', err instanceof Error ? err.message : 'Could not upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleOpenService = (service: GovService) => {
    router.push(`/service/${service.id}`);
  };

  const handleOpenOfficialDoc = (doc: OfficialDocumentGuide) => {
    router.push(`/document/${doc.slug}`);
  };

  const handleOpenDocument = (item: FileItem) => {
    markDocumentViewed(item.id);
    router.push(`/file/${item.id}`);
  };

  const handleToggleStar = async (item: FileItem) => {
    try {
      const updated = await updateFile(item.id, { starred: !item.starred });
      setRecentDocs((prev) => prev.map((entry) => (entry.id === item.id ? updated : entry)));
    } catch (err) {
      Alert.alert('Update Failed', err instanceof Error ? err.message : 'Could not update item');
    }
  };

  const handleDeleteDocument = async (item: FileItem) => {
    try {
      await deleteFile(item.id);
      setRecentDocs((prev) => prev.filter((entry) => entry.id !== item.id));
    } catch (err) {
      Alert.alert('Delete Failed', err instanceof Error ? err.message : 'Could not delete item');
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.scrollContent, { paddingHorizontal: horizontalPadding }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadRecentDocs();
          }}
        />
      }>
      <View style={styles.maxWidthWrap}>
        {/* Navy Hero Dashboard Header */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroBrandRow}>
              <View style={styles.sealBadge}>
                <Ionicons name="shield-checkmark" size={22} color={GovColors.navy900} />
              </View>
              <View>
                <Text style={styles.heroEyebrow}>FILEVIA · CITIZEN PORTAL</Text>
                <Text style={styles.heroTitle}>Home Dashboard</Text>
              </View>
            </View>

            <Pressable
              onPress={() => {
                setRefreshing(true);
                loadRecentDocs();
              }}
              style={styles.refreshBtn}
              accessibilityLabel="Refresh dashboard">
              <Ionicons name="refresh" size={18} color={GovColors.white} />
            </Pressable>
          </View>

          <Text style={styles.heroSubtitle}>
            Search government services, browse your document categories, and access recently viewed
            files.
          </Text>

          {/* Unified Search Bar */}
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={GovColors.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search services or documents..."
              placeholderTextColor={GovColors.textMuted}
              style={styles.searchInput}
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={GovColors.textMuted} />
              </Pressable>
            )}
            <Pressable
              onPress={() => router.push('/search')}
              style={styles.advancedSearchBtn}
              accessibilityLabel="Open search with history and suggestions">
              <Ionicons name="options-outline" size={17} color={GovColors.navy900} />
            </Pressable>
          </View>
        </View>

        {/* Functional Quick Action Cards */}
        <View style={[styles.quickRow, (isTablet || isDesktop) && styles.quickRowWide]}>
          <Pressable
            onPress={handleUploadDocument}
            disabled={uploading}
            style={({ pressed }) => [styles.quickCard, pressed && styles.quickCardPressed]}>
            <View style={styles.quickIcon}>
              {uploading ? (
                <ActivityIndicator size="small" color={GovColors.white} />
              ) : (
                <Ionicons name="cloud-upload-outline" size={20} color={GovColors.white} />
              )}
            </View>
            <View style={styles.quickTextWrap}>
              <Text style={styles.quickTitle}>Upload Document</Text>
              <Text style={styles.quickSub}>Add PDF, ID, or scan</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/starred')}
            style={({ pressed }) => [styles.quickCard, pressed && styles.quickCardPressed]}>
            <View style={styles.quickIcon}>
              <Ionicons name="folder-open-outline" size={20} color={GovColors.white} />
            </View>
            <View style={styles.quickTextWrap}>
              <Text style={styles.quickTitle}>Document Vault</Text>
              <Text style={styles.quickSub}>Browse all folders</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push('/naming-helper')}
            style={({ pressed }) => [styles.quickCard, pressed && styles.quickCardPressed]}>
            <View style={styles.quickIcon}>
              <Ionicons name="sparkles-outline" size={20} color={GovColors.white} />
            </View>
            <View style={styles.quickTextWrap}>
              <Text style={styles.quickTitle}>Naming Helper</Text>
              <Text style={styles.quickSub}>Standardize filenames</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push('/compare')}
            style={({ pressed }) => [styles.quickCard, pressed && styles.quickCardPressed]}>
            <View style={styles.quickIcon}>
              <Ionicons name="git-compare-outline" size={20} color={GovColors.white} />
            </View>
            <View style={styles.quickTextWrap}>
              <Text style={styles.quickTitle}>Compare Docs</Text>
              <Text style={styles.quickSub}>Side-by-side table</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/activity')}
            style={({ pressed }) => [styles.quickCard, pressed && styles.quickCardPressed]}>
            <View style={styles.quickIcon}>
              <Ionicons name="clipboard-outline" size={20} color={GovColors.white} />
            </View>
            <View style={styles.quickTextWrap}>
              <Text style={styles.quickTitle}>Track Status</Text>
              <Text style={styles.quickSub}>3 active requests</Text>
            </View>
          </Pressable>
        </View>

        {/* Official Document Guides Section (Aadhaar, PAN, Voter ID, Passport, DL) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Official Government Documents</Text>
          <Pressable onPress={() => router.push('/(tabs)/explore')}>
            <Text style={styles.linkText}>Explore All</Text>
          </Pressable>
        </View>

        <View style={styles.grid}>
          {filteredOfficialDocs.map((doc) => (
            <OfficialDocCard
              key={doc.slug}
              doc={doc}
              onPress={handleOpenOfficialDoc}
              widthStyle={cardWidthStyle}
            />
          ))}
        </View>

        {/* Document Categories Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Document Categories</Text>
          <Pressable onPress={() => router.push('/(tabs)/starred')}>
            <Text style={styles.linkText}>Open Vault</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}>
          {DOC_CATEGORIES.map((cat) => {
            const active = docCategory === cat.key;
            return (
              <Pressable
                key={cat.key}
                onPress={() => setDocCategory(cat.key)}
                style={[styles.docCategoryCard, active && styles.docCategoryCardActive]}>
                <View style={[styles.docCatIcon, active && styles.docCatIconActive]}>
                  <Ionicons
                    name={cat.icon}
                    size={18}
                    color={active ? GovColors.navy900 : GovColors.white}
                  />
                </View>
                <Text style={[styles.docCatLabel, active && styles.docCatLabelActive]}>
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Recently Viewed Documents Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recently Viewed Documents</Text>
          <Pressable onPress={() => router.push('/(tabs)/starred')}>
            <Text style={styles.linkText}>View All</Text>
          </Pressable>
        </View>

        {docsError ? (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="cloud-offline-outline" size={22} color={GovColors.navy900} />
              <View style={styles.infoBody}>
                <Text style={styles.infoTitle}>Document Server Offline</Text>
                <Text style={styles.infoSub}>{docsError}</Text>
              </View>
              <Pressable onPress={loadRecentDocs} style={styles.smallNavyBtn}>
                <Text style={styles.smallNavyBtnText}>Retry</Text>
              </Pressable>
            </View>
          </View>
        ) : docsLoading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="small" color={GovColors.navy900} />
            <Text style={styles.loadingLabel}>Loading recent documents...</Text>
          </View>
        ) : recentDocs.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="document-outline" size={34} color={GovColors.textMuted} />
            <Text style={styles.emptyTitle}>No matching documents</Text>
            <Text style={styles.emptySub}>
              Upload a document or switch category to view your files.
            </Text>
            <Pressable onPress={handleUploadDocument} style={styles.smallNavyBtn}>
              <Text style={styles.smallNavyBtnText}>Upload Document</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.recentList}>
            {recentDocs.map((item) => (
              <FileRow
                key={item.id}
                item={item}
                onPress={handleOpenDocument}
                onToggleStar={handleToggleStar}
                onDelete={handleDeleteDocument}
              />
            ))}
          </View>
        )}

        {/* Popular Government Services Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Government Services</Text>
          <Pressable onPress={() => setShowAllServices((prev) => !prev)}>
            <Text style={styles.linkText}>
              {showAllServices ? 'Show Top 3' : `See All (${GOV_SERVICES.length})`}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}>
          {SERVICE_CATEGORIES.map((cat) => {
            const active = serviceCategory === cat.key;
            return (
              <Pressable
                key={cat.key}
                onPress={() => setServiceCategory(cat.key)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filteredServices.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="search-outline" size={34} color={GovColors.textMuted} />
            <Text style={styles.emptyTitle}>No matching services</Text>
            <Text style={styles.emptySub}>Try clearing your search or choosing another category.</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onPress={handleOpenService}
                widthStyle={cardWidthStyle}
              />
            ))}
          </View>
        )}

        {/* Bottom Verification Banner */}
        <View style={styles.noticeCard}>
          <View style={styles.noticeIcon}>
            <Ionicons name="lock-closed-outline" size={20} color={GovColors.navy900} />
          </View>
          <View style={styles.noticeBody}>
            <Text style={styles.noticeTitle}>Digital Citizen Vault Ready</Text>
            <Text style={styles.noticeSub}>
              Keep your IDs, tax filings, and certificates organized for instant agency submission.
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/starred')}
            style={styles.smallNavyBtn}>
            <Text style={styles.smallNavyBtnText}>Open</Text>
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
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 32,
  },
  maxWidthWrap: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
  },
  heroCard: {
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.lg,
    padding: 20,
    marginBottom: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  heroBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sealBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: GovColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: '#93C5FD',
    letterSpacing: 0.9,
  },
  heroTitle: {
    color: GovColors.white,
    fontSize: 21,
    fontWeight: '800',
  },
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: GovColors.navy800,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSubtitle: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.md,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: GovColors.textPrimary,
  },
  advancedSearchBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: GovColors.navy100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickRow: {
    flexDirection: 'column',
    gap: 10,
    marginBottom: 20,
  },
  quickRowWide: {
    flexDirection: 'row',
  },
  quickCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.md,
    padding: 13,
    borderWidth: 1,
    borderColor: GovColors.border,
    gap: 12,
  },
  quickCardPressed: {
    backgroundColor: GovColors.navy50,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: GovColors.navy900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTextWrap: {
    flex: 1,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  quickSub: {
    fontSize: 12,
    color: GovColors.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.navy800,
  },
  chipScroll: {
    flexGrow: 0,
    marginBottom: 16,
  },
  chipRow: {
    gap: 10,
    paddingRight: 8,
  },
  docCategoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: GovColors.white,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  docCategoryCardActive: {
    backgroundColor: GovColors.navy900,
    borderColor: GovColors.navy900,
  },
  docCatIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: GovColors.navy900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docCatIconActive: {
    backgroundColor: GovColors.white,
  },
  docCatLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  docCatLabelActive: {
    color: GovColors.white,
  },
  recentList: {
    marginBottom: 18,
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.md,
    borderWidth: 1,
    borderColor: GovColors.border,
    padding: 20,
    marginBottom: 18,
  },
  loadingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: GovColors.textSecondary,
  },
  infoCard: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.md,
    borderWidth: 1,
    borderColor: GovColors.border,
    padding: 14,
    marginBottom: 18,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoBody: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  infoSub: {
    fontSize: 12,
    color: GovColors.textSecondary,
  },
  smallNavyBtn: {
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  smallNavyBtnText: {
    color: GovColors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  chip: {
    backgroundColor: GovColors.white,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 18,
  },
  emptyCard: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    borderWidth: 1,
    borderColor: GovColors.border,
    padding: 26,
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  emptySub: {
    fontSize: 13,
    color: GovColors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GovColors.navy100,
    borderRadius: GovRadius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: GovColors.border,
    gap: 12,
  },
  noticeIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: GovColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeBody: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: GovColors.navy900,
    marginBottom: 2,
  },
  noticeSub: {
    fontSize: 12,
    color: GovColors.textSecondary,
    lineHeight: 17,
  },
});
