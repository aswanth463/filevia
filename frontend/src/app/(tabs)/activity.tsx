import React, { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fetchStats } from '@/api/client';
import { StorageStats } from '@/types/file';
import { formatBytes, getCategoryMeta } from '@/utils/format';

export default function StorageScreen() {
  const [stats, setStats] = useState<StorageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const data = await fetchStats();
      setStats(data);
    } catch {
      // Ignore offline error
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
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  const usedPercent = stats
    ? Math.min(100, Math.round((stats.usedBytes / stats.totalBytes) * 100))
    : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadStats();
          }}
        />
      }>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Cloud Storage</Text>
        <Text style={styles.summaryValue}>
          {stats ? `${formatBytes(stats.usedBytes)} of ${formatBytes(stats.totalBytes)}` : 'Offline'}
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.max(usedPercent, 2)}%` }]} />
        </View>
        <View style={styles.countsRow}>
          <Text style={styles.countLabel}>{stats?.fileCount ?? 0} Files</Text>
          <Text style={styles.countLabel}>{stats?.folderCount ?? 0} Folders</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Breakdown by Category</Text>
      {stats &&
        (Object.keys(stats.byCategory) as Array<keyof StorageStats['byCategory']>).map((key) => {
          const meta = getCategoryMeta(key);
          const entry = stats.byCategory[key];
          return (
            <View key={key} style={styles.categoryCard}>
              <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
                <Ionicons name={meta.icon} size={20} color={meta.color} />
              </View>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{meta.label}</Text>
                <Text style={styles.categorySub}>{entry.count} items</Text>
              </View>
              <Text style={styles.categoryBytes}>{formatBytes(entry.bytes)}</Text>
            </View>
          );
        })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginTop: 6,
    marginBottom: 14,
  },
  progressTrack: {
    height: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2563EB',
    borderRadius: 999,
  },
  countsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  countLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  categorySub: {
    fontSize: 12,
    color: '#6B7280',
  },
  categoryBytes: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
});
