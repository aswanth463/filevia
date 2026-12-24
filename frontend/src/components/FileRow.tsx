import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GovColors, GovRadius } from '@/constants/govTheme';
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
      <View style={styles.iconBox}>
        <Ionicons name={meta.icon} size={22} color={GovColors.navy900} />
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
            color={item.starred ? GovColors.gold : GovColors.textMuted}
          />
        </Pressable>

        <Pressable
          onPress={() => onDelete(item)}
          hitSlop={8}
          style={styles.actionBtn}
          accessibilityLabel="Delete item">
          <Ionicons name="trash-outline" size={19} color={GovColors.danger} />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.md,
    padding: 13,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: GovColors.border,
  },
  cardPressed: {
    backgroundColor: GovColors.navy50,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: GovColors.navy100,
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
    color: GovColors.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: GovColors.textSecondary,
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
