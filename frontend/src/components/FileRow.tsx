import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FileItem } from '@/types/file';
import { formatBytes, formatDate, getCategoryMeta } from '@/utils/format';

interface FileRowProps {
  item: FileItem;
  onPress: (item: FileItem) => void;
  onToggleStar: (item: FileItem) => void;
  onDelete: (item: FileItem) => void;
}

export function FileRow({ item, onPress, onToggleStar, onDelete }: FileRowProps) {
  const meta = getCategoryMeta(item.category);
  const subtitle =
    item.type === 'folder'
      ? `Folder · ${formatDate(item.updatedAt)}`
      : `${formatBytes(item.size)} · ${formatDate(item.updatedAt)}`;

  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
        <Ionicons name={meta.icon} size={22} color={meta.color} />
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => onToggleStar(item)}
          hitSlop={8}
          style={styles.actionBtn}
          accessibilityLabel={item.starred ? 'Unstar item' : 'Star item'}>
          <Ionicons
            name={item.starred ? 'star' : 'star-outline'}
            size={20}
            color={item.starred ? '#F59E0B' : '#9CA3AF'}
          />
        </Pressable>

        <Pressable
          onPress={() => onDelete(item)}
          hitSlop={8}
          style={styles.actionBtn}
          accessibilityLabel="Delete item">
          <Ionicons name="trash-outline" size={19} color="#EF4444" />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardPressed: {
    backgroundColor: '#F9FAFB',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionBtn: {
    padding: 6,
  },
});
