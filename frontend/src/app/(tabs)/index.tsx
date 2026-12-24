import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { GOV_SERVICES, GovService } from '@/data/govServices';
import { ServiceCard } from '@/components/ServiceCard';
import { useResponsive } from '@/hooks/useResponsive';

const CATEGORIES = [
  { key: 'all', label: 'All Services', icon: 'grid-outline' },
  { key: 'identity', label: 'Identity', icon: 'id-card-outline' },
  { key: 'tax', label: 'Tax', icon: 'receipt-outline' },
  { key: 'certificates', label: 'Certificates', icon: 'document-text-outline' },
  { key: 'health', label: 'Health', icon: 'medkit-outline' },
  { key: 'transport', label: 'Transport', icon: 'car-outline' },
] as const;

export default function GovServicesHomeScreen() {
  const router = useRouter();
  const { columns, horizontalPadding, isDesktop, isTablet } = useResponsive();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GOV_SERVICES.filter((service) => {
      const matchesCat = selectedCategory === 'all' || service.category === selectedCategory;
      const matchesQuery =
        !q ||
        service.title.toLowerCase().includes(q) ||
        service.department.toLowerCase().includes(q) ||
        service.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, selectedCategory]);

  const cardWidthStyle = useMemo(() => {
    if (columns === 3) return { width: '32%' as const };
    if (columns === 2) return { width: '48.5%' as const };
    return { width: '100%' as const };
  }, [columns]);

  const handleOpenService = (service: GovService) => {
    router.push(`/service/${service.id}`);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.scrollContent, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.maxWidthWrap}>
        {/* Navy Hero Banner */}
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.sealBadge}>
              <Ionicons name="shield-checkmark" size={24} color={GovColors.navy900} />
            </View>
            <View style={styles.heroBadgePill}>
              <Text style={styles.heroBadgeText}>OFFICIAL CITIZEN PORTAL</Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>Public Services, Simplified</Text>
          <Text style={styles.heroSubtitle}>
            Apply for certificates, manage tax filings, and store verified government documents in
            one secure portal.
          </Text>

          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={GovColors.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search passports, licenses, tax, health..."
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

        {/* Quick Action Strip */}
        <View style={[styles.quickRow, (isTablet || isDesktop) && styles.quickRowWide]}>
          <Pressable
            onPress={() => router.push('/(tabs)/starred')}
            style={({ pressed }) => [styles.quickCard, pressed && styles.quickCardPressed]}>
            <View style={styles.quickIcon}>
              <Ionicons name="cloud-upload-outline" size={20} color={GovColors.white} />
            </View>
            <View style={styles.quickTextWrap}>
              <Text style={styles.quickTitle}>Document Vault</Text>
              <Text style={styles.quickSub}>Upload & verify IDs</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/activity')}
            style={({ pressed }) => [styles.quickCard, pressed && styles.quickCardPressed]}>
            <View style={styles.quickIcon}>
              <Ionicons name="checkmark-done-outline" size={20} color={GovColors.white} />
            </View>
            <View style={styles.quickTextWrap}>
              <Text style={styles.quickTitle}>Track Applications</Text>
              <Text style={styles.quickSub}>3 active requests</Text>
            </View>
          </Pressable>
        </View>

        {/* Category Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <Pressable
                key={cat.key}
                onPress={() => setSelectedCategory(cat.key)}
                style={[styles.chip, active && styles.chipActive]}>
                <Ionicons
                  name={cat.icon}
                  size={15}
                  color={active ? GovColors.white : GovColors.navy900}
                />
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Responsive Services Grid */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Available Government Services</Text>
          <Text style={styles.sectionCount}>{filteredServices.length} services</Text>
        </View>

        {filteredServices.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="search-outline" size={36} color={GovColors.textMuted} />
            <Text style={styles.emptyTitle}>No matching services</Text>
            <Text style={styles.emptySub}>Try clearing your search or selecting another category.</Text>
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

        {/* Public Notice Banner */}
        <View style={styles.noticeCard}>
          <View style={styles.noticeIcon}>
            <Ionicons name="megaphone-outline" size={20} color={GovColors.navy900} />
          </View>
          <View style={styles.noticeBody}>
            <Text style={styles.noticeTitle}>Digital Verification Active</Text>
            <Text style={styles.noticeSub}>
              All PDFs and IDs uploaded to your Document Vault are encrypted and ready for instant
              agency submission.
            </Text>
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
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sealBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: GovColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadgePill: {
    backgroundColor: GovColors.navy800,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: GovRadius.pill,
  },
  heroBadgeText: {
    color: GovColors.white,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  heroTitle: {
    color: GovColors.white,
    fontSize: 23,
    fontWeight: '800',
    marginBottom: 6,
  },
  heroSubtitle: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 16,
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
  quickRow: {
    flexDirection: 'column',
    gap: 10,
    marginBottom: 16,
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
    padding: 14,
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
  sectionCount: {
    fontSize: 12,
    fontWeight: '600',
    color: GovColors.navy800,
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
    padding: 32,
    alignItems: 'center',
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
    marginTop: 10,
  },
  emptySub: {
    fontSize: 13,
    color: GovColors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: GovColors.navy100,
    borderRadius: GovRadius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: GovColors.border,
    gap: 12,
  },
  noticeIcon: {
    width: 36,
    height: 36,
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
    lineHeight: 18,
  },
});
