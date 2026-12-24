import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { OfficialDocumentGuide } from '@/data/officialDocuments';

interface OfficialDocCardProps {
  doc: OfficialDocumentGuide;
  onPress: (doc: OfficialDocumentGuide) => void;
  widthStyle?: { width: `${number}%` | number };
}

export function OfficialDocCard({ doc, onPress, widthStyle }: OfficialDocCardProps) {
  return (
    <Pressable
      onPress={() => onPress(doc)}
      style={({ pressed }) => [styles.card, widthStyle, pressed && styles.cardPressed]}>
      <View style={styles.topRow}>
        <View style={styles.iconBox}>
          <Ionicons name={doc.icon} size={23} color={GovColors.white} />
        </View>
        <View style={styles.categoryPill}>
          <Text style={styles.categoryText}>{doc.category}</Text>
        </View>
      </View>

      <Text style={styles.title}>{doc.name}</Text>
      <Text style={styles.authority} numberOfLines={1}>
        {doc.authority}
      </Text>
      <Text style={styles.description} numberOfLines={2}>
        {doc.description}
      </Text>

      <View style={styles.footer}>
        <View style={styles.refRow}>
          <Ionicons name="link-outline" size={14} color={GovColors.navy800} />
          <Text style={styles.refText} numberOfLines={1}>
            {doc.referenceCode}
          </Text>
        </View>
        <Ionicons name="chevron-forward-circle" size={20} color={GovColors.navy900} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: GovColors.border,
    shadowColor: GovColors.navy950,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    justifyContent: 'space-between',
  },
  cardPressed: {
    backgroundColor: GovColors.navy50,
    borderColor: GovColors.navy800,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: GovColors.navy900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPill: {
    backgroundColor: GovColors.navy100,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: GovRadius.pill,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: GovColors.textPrimary,
    marginBottom: 2,
  },
  authority: {
    fontSize: 12,
    fontWeight: '600',
    color: GovColors.navy800,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: GovColors.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: GovColors.navy50,
    gap: 8,
  },
  refRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  refText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: GovColors.navy800,
  },
});
