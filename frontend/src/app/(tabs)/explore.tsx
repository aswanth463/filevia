import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { OfficialDocCard } from '@/components/OfficialDocCard';
import { ServiceCard } from '@/components/ServiceCard';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { GOV_SERVICES, GovService } from '@/data/govServices';
import { OFFICIAL_DOCUMENTS, OfficialDocumentGuide } from '@/data/officialDocuments';
import { useResponsive } from '@/hooks/useResponsive';

const DEPARTMENTS = [
  { key: 'all', label: 'All Departments', icon: 'apps-outline' },
  { key: 'identity', label: 'Identity & ID', icon: 'id-card-outline' },
  { key: 'tax', label: 'Tax & Revenue', icon: 'receipt-outline' },
  { key: 'certificates', label: 'Certificates', icon: 'document-text-outline' },
  { key: 'health', label: 'Healthcare', icon: 'medkit-outline' },
  { key: 'transport', label: 'Transport', icon: 'car-outline' },
] as const;

export default function ExploreScreen() {
  const router = useRouter();
  const { columns, horizontalPadding } = useResponsive();
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GOV_SERVICES.filter((service) => {
      const matchesDept = selectedDept === 'all' || service.category === selectedDept;
      const matchesQuery =
        !q ||
        service.title.toLowerCase().includes(q) ||
        service.department.toLowerCase().includes(q) ||
        service.description.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [search, selectedDept]);

  const filteredOfficialDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return OFFICIAL_DOCUMENTS;
    return OFFICIAL_DOCUMENTS.filter(
      (doc) =>
        doc.name.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.authority.toLowerCase().includes(q)
    );
  }, [search]);

  const cardWidthStyle = useMemo(() => {
    if (columns === 3) return { width: '32%' as const };
    if (columns === 2) return { width: '48.5%' as const };
    return { width: '100%' as const };
  }, [columns]);

  const handleOpenService = (service: GovService) => {
    router.push(`/service/${service.id}`);
  };

  const handleOpenDoc = (doc: OfficialDocumentGuide) => {
    router.push(`/document/${doc.slug}`);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.maxWidthWrap}>
        {/* Explore Header */}
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>EXPLORE PUBLIC SERVICES</Text>
          <Text style={styles.title}>Government Agencies & Forms</Text>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={GovColors.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search agencies, permits, certificates..."
              placeholderTextColor={GovColors.textMuted}
              style={styles.searchInput}
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={GovColors.textMuted} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Department Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}>
          {DEPARTMENTS.map((dept) => {
            const active = selectedDept === dept.key;
            return (
              <Pressable
                key={dept.key}
                onPress={() => setSelectedDept(dept.key)}
                style={[styles.chip, active && styles.chipActive]}>
                <Ionicons
                  name={dept.icon}
                  size={15}
                  color={active ? GovColors.white : GovColors.navy900}
                />
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{dept.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Official Documents Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Official Documents ({filteredOfficialDocs.length})</Text>
          <Pressable onPress={() => router.push('/(tabs)/starred')}>
            <Text style={styles.linkText}>Open Vault</Text>
          </Pressable>
        </View>

        <View style={[styles.grid, { marginBottom: 22 }]}>
          {filteredOfficialDocs.map((doc) => (
            <OfficialDocCard
              key={doc.slug}
              doc={doc}
              onPress={handleOpenDoc}
              widthStyle={cardWidthStyle}
            />
          ))}
        </View>

        {/* Results */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Directory ({filtered.length})</Text>
          <Pressable onPress={() => router.push('/(tabs)/activity')}>
            <Text style={styles.linkText}>Track Applications</Text>
          </Pressable>
        </View>

        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="compass-outline" size={38} color={GovColors.textMuted} />
            <Text style={styles.emptyTitle}>No services found</Text>
            <Text style={styles.emptySub}>Try another keyword or clear the department filter.</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {filtered.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onPress={handleOpenService}
                widthStyle={cardWidthStyle}
              />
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
    paddingBottom: 32,
  },
  maxWidthWrap: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
  },
  headerCard: {
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.lg,
    padding: 20,
    marginBottom: 14,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: '#93C5FD',
    letterSpacing: 0.9,
    marginBottom: 4,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: GovColors.white,
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.md,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: GovColors.textPrimary,
  },
  chipScroll: {
    flexGrow: 0,
    marginBottom: 16,
  },
  chipRow: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  emptyCard: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    borderWidth: 1,
    borderColor: GovColors.border,
    padding: 32,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  emptySub: {
    fontSize: 13,
    color: GovColors.textSecondary,
    textAlign: 'center',
  },
});
