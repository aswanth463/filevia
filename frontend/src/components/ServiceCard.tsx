import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { GovService } from '@/data/govServices';

interface ServiceCardProps {
  service: GovService;
  onPress: (service: GovService) => void;
  widthStyle?: { width: `${number}%` | number };
}

export function ServiceCard({ service, onPress, widthStyle }: ServiceCardProps) {
  return (
    <Pressable
      onPress={() => onPress(service)}
      style={({ pressed }) => [
        styles.card,
        widthStyle,
        pressed && styles.cardPressed,
      ]}>
      <View style={styles.topRow}>
        <View style={styles.iconBadge}>
          <Ionicons name={service.icon} size={24} color={GovColors.navy900} />
        </View>
        <View style={styles.feePill}>
          <Text style={styles.feeText}>{service.fee}</Text>
        </View>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {service.title}
      </Text>
      <Text style={styles.department} numberOfLines={1}>
        {service.department}
      </Text>
      <Text style={styles.description} numberOfLines={2}>
        {service.description}
      </Text>

      <View style={styles.footer}>
        <View style={styles.timeRow}>
          <Ionicons name="time-outline" size={14} color={GovColors.navy800} />
          <Text style={styles.timeText}>{service.processingTime}</Text>
        </View>
        <Ionicons name="arrow-forward-circle" size={20} color={GovColors.navy900} />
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
    shadowOpacity: 0.06,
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
  },
  iconBadge: {
    width: 46,
    height: 46,
    borderRadius: GovRadius.md,
    backgroundColor: GovColors.navy100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feePill: {
    backgroundColor: GovColors.navy900,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: GovRadius.pill,
  },
  feeText: {
    color: GovColors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
    marginBottom: 3,
  },
  department: {
    fontSize: 12,
    fontWeight: '600',
    color: GovColors.navy800,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: GovColors.textSecondary,
    lineHeight: 18,
    marginBottom: 14,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: GovColors.navy50,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    color: GovColors.navy800,
  },
});
