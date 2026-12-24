import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { deleteFile, fetchFiles, updateFile } from '@/api/client';
import { FileRow } from '@/components/FileRow';
import { FileItem } from '@/types/file';

export default function StarredScreen() {
  const router = useRouter();
  const [items, setItems] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStarred = useCallback(async () => {
    try {
      const data = await fetchFiles({ starred: true });
      setItems(data);
    } catch {
      // Handled by empty state
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStarred();
    }, [loadStarred])
  );

  const handleToggleStar = async (item: FileItem) => {
    await updateFile(item.id, { starred: !item.starred });
    setItems((prev) => prev.filter((entry) => entry.id !== item.id));
  };

  const handleDelete = async (item: FileItem) => {
    await deleteFile(item.id);
    setItems((prev) => prev.filter((entry) => entry.id !== item.id));
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadStarred();
            }}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="star-outline" size={44} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No starred items</Text>
            <Text style={styles.emptySub}>Tap the star icon on any file to pin it here.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <FileRow
            item={item}
            onPress={(selected) => {
              if (selected.type === 'file') {
                router.push(`/file/${selected.id}`);
              }
            }}
            onToggleStar={handleToggleStar}
            onDelete={handleDelete}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 72,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  emptySub: {
    marginTop: 4,
    fontSize: 13,
    color: '#6B7280',
  },
});
