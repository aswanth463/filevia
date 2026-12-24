import React, { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fetchStats } from '@/api/client';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { SAMPLE_APPLICATIONS } from '@/data/govServices';
import { useResponsive } from '@/hooks/useResponsive';
import { StorageStats } from '@/types/file';
import { formatBytes } from '@/utils/format';

export default function StatusScreen() {
  const { horizontalPadding, isDesktop, isTablet } = useResponsive();
  const [stats, setStats] = useState<StorageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const data = await fetchStats();
      setStats(data);
    } catch {
      // Offline fallback
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={GovColors.navy900} />
      </View>
    );
  }

  const usedPercent = stats
    ? Math.min(100, Math.round((stats.usedBytes / stats.totalBytes) * 100))
    : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadStats();
          }}
        />
      }>
      <View style={styles.maxWidthWrap}>
        {/* Vault Storage Summary */}
        <View style={styles.navySummaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>CITIZEN VAULT STORAGE</Text>
              <Text style={styles.summaryValue}>
                {stats ? `${formatBytes(stats.usedBytes)} / ${formatBytes(stats.totalBytes)}` : 'Offline'}
              </Text>
            </View>
            <View style={styles.shieldCircle}>
              <Ionicons name="lock-closed" size={20} color={GovColors.navy900} />
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.max(usedPercent, 3)}%` }]} />
          </View>

          <View style={styles.countsRow}>
            <Text style={styles.countText}>{stats?.fileCount ?? 0} Verified Files</Text>
            <Text style={styles.countText}>{stats?.folderCount ?? 0} Folders</Text>
          </View>
        </View>

        {/* Active Government Applications */}
        <Text style={styles.sectionTitle}>Recent Service Applications</Text>
        <View style={[styles.appGrid, (isTablet || isDesktop) && styles.appGridWide]}>
          {SAMPLE_APPLICATIONS.map((app) => {
            const isApproved = app.status === 'Approved';
            const isReview = app.status === 'In Review';
            return (
              <View
                key={app.id}
                style={[styles.appCard, (isTablet || isDesktop) && styles.appCardWide]}>
                <View style={styles.appTop}>
                  <Text style={styles.refNo}>{app.referenceNo}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      isApproved
                        ? styles.badgeApproved
                        : isReview
                          ? styles.badgeReview
                          : styles.badgeAction,
                    ]}>
                    <Text
                      style={[
                        styles.statusText,
                        isApproved
                          ? styles.textApproved
                          : isReview
                            ? styles.textReview
                            : styles.textAction,
                      ]}>
                      {app.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.appTitle}>{app.serviceTitle}</Text>
                <Text style={styles.appDept}>{app.department}</Text>
                <Text style={styles.appDate}>Submitted {app.submittedAt}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navySummaryCard: {
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.lg,
    padding: 20,
    marginBottom: 22,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#CBD5E1',
    letterSpacing: 0.8,
  },
  summaryValue: {
    fontSize: 21,
    fontWeight: '800',
    color: GovColors.white,
    marginTop: 4,
  },
  shieldCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: GovColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: GovRadius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.pill,
  },
  countsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: GovColors.textPrimary,
    marginBottom: 12,
  },
  appGrid: {
    gap: 12,
  },
  appGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  appCard: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.md,
    padding: 16,
    borderWidth: 1,
    borderColor: GovColors.border,
  },
  appCardWide: {
    width: '48.5%',
  },
  appTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  refNo: {
    fontSize: 12,
    fontWeight: '700',
    color: GovColors.navy800,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: GovRadius.pill,
  },
  badgeApproved: {
    backgroundColor: GovColors.successBg,
  },
  badgeReview: {
    backgroundColor: GovColors.navy100,
  },
  badgeAction: {
    backgroundColor: GovColors.goldBg,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  textApproved: {
    color: GovColors.success,
  },
  textReview: {
    color: GovColors.navy900,
  },
  textAction: {
    color: GovColors.gold,
  },
  appTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
    marginBottom: 2,
  },
  appDept: {
    fontSize: 13,
    color: GovColors.textSecondary,
    marginBottom: 8,
  },
  appDate: {
    fontSize: 12,
    color: GovColors.textMuted,
  },
});
