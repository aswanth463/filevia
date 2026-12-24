import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GovColors } from '@/constants/govTheme';

interface FileviaLogoProps {
  size?: 'md' | 'lg';
}

export function FileviaLogo({ size = 'lg' }: FileviaLogoProps) {
  const isLarge = size === 'lg';
  const boxSize = isLarge ? 96 : 64;
  const docWidth = isLarge ? 48 : 32;
  const docHeight = isLarge ? 58 : 38;

  return (
    <View
      style={[
        styles.outerBox,
        {
          width: boxSize,
          height: boxSize,
          borderRadius: isLarge ? 28 : 18,
        },
      ]}>
      {/* Stylized Document Sheet */}
      <View
        style={[
          styles.docSheet,
          {
            width: docWidth,
            height: docHeight,
            borderRadius: isLarge ? 10 : 7,
          },
        ]}>
        {/* Folded corner */}
        <View style={styles.foldCorner} />

        {/* Document text lines */}
        <View style={styles.linesWrap}>
          <View style={[styles.docLine, { width: '55%' }]} />
          <View style={[styles.docLine, { width: '85%' }]} />
          <View style={[styles.docLine, { width: '70%' }]} />
        </View>
      </View>

      {/* Verification Shield Badge */}
      <View
        style={[
          styles.shieldBadge,
          {
            width: isLarge ? 30 : 22,
            height: isLarge ? 30 : 22,
            borderRadius: isLarge ? 15 : 11,
          },
        ]}>
        <Ionicons
          name="shield-checkmark"
          size={isLarge ? 16 : 12}
          color={GovColors.white}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerBox: {
    backgroundColor: GovColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  docSheet: {
    backgroundColor: GovColors.navy900,
    padding: 8,
    justifyContent: 'flex-end',
    position: 'relative',
    overflow: 'hidden',
  },
  foldCorner: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 14,
    height: 14,
    backgroundColor: GovColors.navy700,
    borderBottomLeftRadius: 6,
  },
  linesWrap: {
    gap: 5,
  },
  docLine: {
    height: 3.5,
    borderRadius: 2,
    backgroundColor: GovColors.white,
    opacity: 0.92,
  },
  shieldBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: GovColors.gold,
    borderWidth: 2,
    borderColor: GovColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
