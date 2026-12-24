import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GovColors, GovRadius } from '@/constants/govTheme';

interface OnboardingIllustrationProps {
  variant: 'services' | 'vault' | 'tracking';
}

export function OnboardingIllustration({ variant }: OnboardingIllustrationProps) {
  return (
    <View style={styles.stage}>
      <View style={styles.outerRing} />
      <View style={styles.innerCircle} />

      {variant === 'services' && (
        <View style={styles.composition}>
          {/* Floating side badges */}
          <View style={[styles.floatingBadge, styles.topLeftBadge]}>
            <Ionicons name="id-card-outline" size={20} color={GovColors.navy900} />
          </View>
          <View style={[styles.floatingBadge, styles.bottomRightBadge]}>
            <Ionicons name="receipt-outline" size={20} color={GovColors.navy900} />
          </View>

          {/* Central Navy Card */}
          <View style={styles.mainCard}>
            <View style={styles.mainIconCircle}>
              <Ionicons name="shield-checkmark" size={38} color={GovColors.white} />
            </View>
            <View style={styles.cardLines}>
              <View style={[styles.line, { width: 88, backgroundColor: GovColors.navy900 }]} />
              <View style={[styles.line, { width: 62, backgroundColor: '#94A3B8' }]} />
            </View>
          </View>
        </View>
      )}

      {variant === 'vault' && (
        <View style={styles.composition}>
          <View style={[styles.floatingBadge, styles.topRightBadge]}>
            <Ionicons name="checkmark-circle" size={22} color={GovColors.success} />
          </View>
          <View style={[styles.floatingBadge, styles.bottomLeftBadge]}>
            <Ionicons name="cloud-upload-outline" size={20} color={GovColors.navy900} />
          </View>

          {/* Back document card */}
          <View style={styles.backSheet} />

          {/* Front Vault Card */}
          <View style={styles.mainCard}>
            <View style={[styles.mainIconCircle, { backgroundColor: GovColors.navy800 }]}>
              <Ionicons name="folder-open" size={36} color={GovColors.white} />
            </View>
            <View style={styles.lockPill}>
              <Ionicons name="lock-closed" size={13} color={GovColors.gold} />
              <View style={[styles.line, { width: 48, backgroundColor: GovColors.navy900 }]} />
            </View>
          </View>
        </View>
      )}

      {variant === 'tracking' && (
        <View style={styles.composition}>
          <View style={[styles.floatingBadge, styles.topLeftBadge]}>
            <Ionicons name="notifications-outline" size={20} color={GovColors.navy900} />
          </View>
          <View style={[styles.floatingBadge, styles.bottomRightBadge]}>
            <Ionicons name="ribbon-outline" size={20} color={GovColors.gold} />
          </View>

          {/* Status Timeline Card */}
          <View style={styles.timelineCard}>
            <View style={styles.stepRow}>
              <View style={[styles.stepDot, { backgroundColor: GovColors.success }]} />
              <View style={[styles.line, { width: 78, backgroundColor: GovColors.navy900 }]} />
            </View>
            <View style={styles.stepRow}>
              <View style={[styles.stepDot, { backgroundColor: GovColors.success }]} />
              <View style={[styles.line, { width: 92, backgroundColor: GovColors.navy900 }]} />
            </View>
            <View style={styles.stepRow}>
              <View style={[styles.stepDot, { backgroundColor: GovColors.gold }]} />
              <View style={[styles.line, { width: 64, backgroundColor: '#94A3B8' }]} />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: 240,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outerRing: {
    position: 'absolute',
    width: 212,
    height: 212,
    borderRadius: 106,
    borderWidth: 1.5,
    borderColor: GovColors.border,
    borderStyle: 'dashed',
  },
  innerCircle: {
    position: 'absolute',
    width: 168,
    height: 168,
    borderRadius: 84,
    backgroundColor: GovColors.navy100,
  },
  composition: {
    width: 200,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backSheet: {
    position: 'absolute',
    width: 128,
    height: 124,
    borderRadius: GovRadius.lg,
    backgroundColor: GovColors.navy900,
    transform: [{ rotate: '-8deg' }, { translateX: -8 }],
    opacity: 0.9,
  },
  mainCard: {
    width: 138,
    height: 132,
    borderRadius: GovRadius.lg,
    backgroundColor: GovColors.white,
    borderWidth: 1,
    borderColor: GovColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    shadowColor: GovColors.navy950,
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  mainIconCircle: {
    width: 66,
    height: 66,
    borderRadius: 20,
    backgroundColor: GovColors.navy900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLines: {
    gap: 6,
    alignItems: 'center',
  },
  line: {
    height: 6,
    borderRadius: 3,
  },
  lockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: GovColors.navy50,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: GovRadius.pill,
  },
  timelineCard: {
    width: 158,
    borderRadius: GovRadius.lg,
    backgroundColor: GovColors.white,
    borderWidth: 1,
    borderColor: GovColors.border,
    padding: 18,
    gap: 14,
    shadowColor: GovColors.navy950,
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  floatingBadge: {
    position: 'absolute',
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: GovColors.white,
    borderWidth: 1,
    borderColor: GovColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GovColors.navy950,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    zIndex: 2,
  },
  topLeftBadge: {
    top: 8,
    left: 6,
  },
  topRightBadge: {
    top: 6,
    right: 8,
  },
  bottomLeftBadge: {
    bottom: 8,
    left: 6,
  },
  bottomRightBadge: {
    bottom: 8,
    right: 6,
  },
});
