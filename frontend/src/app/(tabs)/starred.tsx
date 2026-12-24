import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import {
  createFolder,
  deleteFile,
  fetchFiles,
  updateFile,
  uploadFile,
} from '@/api/client';
import { FileRow } from '@/components/FileRow';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { FileItem } from '@/types/file';

export default function DocumentVaultScreen() {
  const router = useRouter();
  const { horizontalPadding } = useResponsive();
  const [items, setItems] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [folderStack, setFolderStack] = useState<{ id: string | null; name: string }[]>([
    { id: null, name: 'Citizen Vault' },
  ]);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [uploading, setUploading] = useState(false);

  const currentFolder = folderStack[folderStack.length - 1];

  const loadFiles = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchFiles({
        folderId: search ? undefined : currentFolder.id,
        search: search.trim() || undefined,
      });
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Filevia backend');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentFolder.id, search]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const handleUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      setUploading(true);
      await uploadFile({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType,
        parentId: currentFolder.id,
        file: (asset as unknown as { file?: File }).file,
      });
      await loadFiles();
    } catch (err) {
      Alert.alert('Upload Failed', err instanceof Error ? err.message : 'Could not upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateFolder = async () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    try {
      await createFolder(trimmed, currentFolder.id);
      setNewFolderName('');
      setFolderModalOpen(false);
      await loadFiles();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Could not create folder');
    }
  };

  const handlePressItem = (item: FileItem) => {
    if (item.type === 'folder') {
      setFolderStack((prev) => [...prev, { id: item.id, name: item.name }]);
    } else {
      router.push(`/file/${item.id}`);
    }
  };

  const handleToggleStar = async (item: FileItem) => {
    const updated = await updateFile(item.id, { starred: !item.starred });
    setItems((prev) => prev.map((entry) => (entry.id === item.id ? updated : entry)));
  };

  const handleDelete = async (item: FileItem) => {
    await deleteFile(item.id);
    setItems((prev) => prev.filter((entry) => entry.id !== item.id));
  };

  return (
    <View style={[styles.container, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.maxWidthWrap}>
        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={GovColors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search verified citizen documents..."
            placeholderTextColor={GovColors.textMuted}
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={GovColors.textMuted} />
            </Pressable>
          )}
        </View>

        <View style={styles.toolbar}>
          <View style={styles.breadcrumb}>
            {folderStack.length > 1 && (
              <Pressable
                onPress={() => setFolderStack((prev) => prev.slice(0, -1))}
                style={styles.backBtn}>
                <Ionicons name="arrow-back" size={18} color={GovColors.navy900} />
              </Pressable>
            )}
            <Text style={styles.folderTitle} numberOfLines={1}>
              {currentFolder.name}
            </Text>
          </View>

          <View style={styles.toolbarActions}>
            <Pressable onPress={() => setFolderModalOpen(true)} style={styles.secondaryBtn}>
              <Ionicons name="folder-outline" size={16} color={GovColors.navy900} />
              <Text style={styles.secondaryBtnText}>Folder</Text>
            </Pressable>

            <Pressable onPress={handleUpload} disabled={uploading} style={styles.primaryBtn}>
              {uploading ? (
                <ActivityIndicator size="small" color={GovColors.white} />
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={16} color={GovColors.white} />
                  <Text style={styles.primaryBtnText}>Upload</Text>
                </>
              )}
            </Pressable>
          </View>
        </View>

        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="warning-outline" size={18} color={GovColors.danger} />
            <Text style={styles.errorText} numberOfLines={2}>
              {error}
            </Text>
            <Pressable onPress={loadFiles}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        )}

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={GovColors.navy900} />
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  loadFiles();
                }}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Ionicons name="folder-open-outline" size={44} color={GovColors.textMuted} />
                <Text style={styles.emptyTitle}>No documents in this folder</Text>
                <Text style={styles.emptySub}>
                  Tap Upload to store IDs, certificates, or tax receipts.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <FileRow
                item={item}
                onPress={handlePressItem}
                onToggleStar={handleToggleStar}
                onDelete={handleDelete}
              />
            )}
          />
        )}
      </View>

      <Modal visible={folderModalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create Document Folder</Text>
            <TextInput
              value={newFolderName}
              onChangeText={setNewFolderName}
              placeholder="e.g. Tax Returns 2026"
              autoFocus
              style={styles.modalInput}
            />
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  setFolderModalOpen(false);
                  setNewFolderName('');
                }}
                style={styles.modalCancel}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleCreateFolder} style={styles.modalConfirm}>
                <Text style={styles.modalConfirmText}>Create</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GovColors.surface,
    paddingTop: 14,
  },
  maxWidthWrap: {
    flex: 1,
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.md,
    borderWidth: 1,
    borderColor: GovColors.border,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: GovColors.textPrimary,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 12,
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  backBtn: {
    marginRight: 6,
    padding: 4,
  },
  folderTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  toolbarActions: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: GovRadius.sm,
    backgroundColor: GovColors.navy100,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: GovRadius.sm,
    backgroundColor: GovColors.navy900,
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.white,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: GovColors.dangerBg,
    borderRadius: GovRadius.sm,
    padding: 10,
    marginBottom: 10,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: GovColors.danger,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '700',
    color: GovColors.danger,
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
    paddingTop: 64,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  emptySub: {
    marginTop: 4,
    fontSize: 13,
    color: GovColors.textSecondary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 20, 48, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: GovColors.textPrimary,
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: GovColors.textPrimary,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  modalCancel: {
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  modalCancelText: {
    color: GovColors.textSecondary,
    fontWeight: '600',
  },
  modalConfirm: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: GovRadius.sm,
    backgroundColor: GovColors.navy900,
  },
  modalConfirmText: {
    color: GovColors.white,
    fontWeight: '700',
  },
});
