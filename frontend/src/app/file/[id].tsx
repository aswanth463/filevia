import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { deleteFile, fetchFileById, getDownloadUrl, updateFile } from '@/api/client';
import { FileItem } from '@/types/file';
import { formatBytes, formatDate, getCategoryMeta } from '@/utils/format';

export default function FileDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<FileItem | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetchFileById(id)
      .then((data) => {
        setItem(data);
        setNameInput(data.name);
      })
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.center}>
        <Text style={styles.missingText}>File not found.</Text>
      </View>
    );
  }

  const meta = getCategoryMeta(item.category);

  const handleRename = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed || trimmed === item.name) return;
    const updated = await updateFile(item.id, { name: trimmed });
    setItem(updated);
    Alert.alert('Renamed', 'File name updated.');
  };

  const handleToggleStar = async () => {
    const updated = await updateFile(item.id, { starred: !item.starred });
    setItem(updated);
  };

  const handleDelete = async () => {
    await deleteFile(item.id);
    router.back();
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
          <Ionicons name={meta.icon} size={36} color={meta.color} />
        </View>
        <Text style={styles.fileName}>{item.name}</Text>
        <Text style={styles.fileMeta}>
          {meta.label} · {formatBytes(item.size)}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Rename</Text>
        <View style={styles.renameRow}>
          <TextInput value={nameInput} onChangeText={setNameInput} style={styles.input} />
          <Pressable onPress={handleRename} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Save</Text>
          </Pressable>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaKey}>MIME Type</Text>
          <Text style={styles.metaVal}>{item.mimeType}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaKey}>Updated</Text>
          <Text style={styles.metaVal}>{formatDate(item.updatedAt)}</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <Pressable onPress={handleToggleStar} style={styles.actionBtn}>
          <Ionicons
            name={item.starred ? 'star' : 'star-outline'}
            size={18}
            color={item.starred ? '#F59E0B' : '#374151'}
          />
          <Text style={styles.actionText}>{item.starred ? 'Starred' : 'Star'}</Text>
        </Pressable>

        <Pressable
          onPress={() => Linking.openURL(getDownloadUrl(item.id))}
          style={[styles.actionBtn, styles.downloadBtn]}>
          <Ionicons name="download-outline" size={18} color="#FFFFFF" />
          <Text style={styles.downloadText}>Download</Text>
        </Pressable>

        <Pressable onPress={handleDelete} style={[styles.actionBtn, styles.deleteBtn]}>
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
    gap: 14,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  headerCard: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  iconBox: {
    width: 72,
    height: 72,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  fileName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  fileMeta: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  renameRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111827',
  },
  saveBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  metaKey: {
    fontSize: 13,
    color: '#6B7280',
  },
  metaVal: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
  },
  actionText: {
    fontWeight: '600',
    color: '#374151',
  },
  downloadBtn: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  downloadText: {
    fontWeight: '600',
    color: '#FFFFFF',
  },
  deleteBtn: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  deleteText: {
    fontWeight: '600',
    color: '#EF4444',
  },
});
