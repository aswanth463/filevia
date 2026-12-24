import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { checkHealth, getApiBaseUrl, setApiBaseUrl } from '@/api/client';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { useResponsive } from '@/hooks/useResponsive';

export default function ProfileSettingsScreen() {
  const router = useRouter();
  const { horizontalPadding } = useResponsive();
  const [url, setUrl] = useState(getApiBaseUrl());
  const [status, setStatus] = useState<string | null>(null);
  const [ok, setOk] = useState<boolean | null>(null);

  const handleTestConnection = async () => {
    setApiBaseUrl(url.trim());
    try {
      const res = await checkHealth();
      setOk(true);
      setStatus(`Connected to ${res.service} (${res.status})`);
    } catch (err) {
      setOk(false);
      setStatus(err instanceof Error ? err.message : 'Connection failed');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.maxWidthWrap}>
        {/* Citizen Identity Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color={GovColors.navy900} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>Verified Citizen Account</Text>
            <Text style={styles.profileId}>Citizen ID: CIV-2026-0491</Text>
          </View>
          <View style={styles.verifiedPill}>
            <Ionicons name="checkmark-circle" size={14} color={GovColors.success} />
            <Text style={styles.verifiedText}>Verified</Text>
          </View>
        </View>

        {/* Quick Navigation Links */}
        <View style={styles.card}>
          <Text style={styles.title}>Quick Shortcuts</Text>
          <Pressable
            onPress={() => router.push('/(tabs)/starred')}
            style={styles.navRow}>
            <Ionicons name="bookmark-outline" size={18} color={GovColors.navy900} />
            <Text style={styles.navText}>Saved Documents & Vault</Text>
            <Ionicons name="chevron-forward" size={18} color={GovColors.textMuted} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/(tabs)/activity')}
            style={styles.navRow}>
            <Ionicons name="clipboard-outline" size={18} color={GovColors.navy900} />
            <Text style={styles.navText}>Applications & Storage Status</Text>
            <Ionicons name="chevron-forward" size={18} color={GovColors.textMuted} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/onboarding')}
            style={styles.navRow}>
            <Ionicons name="sparkles-outline" size={18} color={GovColors.navy900} />
            <Text style={styles.navText}>Replay App Tour</Text>
            <Ionicons name="chevron-forward" size={18} color={GovColors.textMuted} />
          </Pressable>
        </View>

        {/* Backend Portal Config */}
        <View style={styles.card}>
          <Text style={styles.title}>Portal Backend Connection</Text>
          <Text style={styles.subtitle}>
            Configure the Filevia Express API endpoint. Use localhost on Web/iOS, or 10.0.2.2 on
            Android Emulator.
          </Text>

          <TextInput
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="http://localhost:4000"
            style={styles.input}
          />

          <Pressable onPress={handleTestConnection} style={styles.button}>
            <Ionicons name="pulse-outline" size={18} color={GovColors.white} />
            <Text style={styles.buttonText}>Save & Test Connection</Text>
          </Pressable>

          {status && (
            <View style={[styles.statusBox, ok ? styles.statusOk : styles.statusErr]}>
              <Text style={[styles.statusText, ok ? styles.statusTextOk : styles.statusTextErr]}>
                {status}
              </Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GovColors.surface,
  },
  content: {
    paddingTop: 16,
    paddingBottom: 32,
  },
  maxWidthWrap: {
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
    gap: 14,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.lg,
    padding: 18,
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: GovColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.white,
  },
  profileId: {
    fontSize: 12,
    color: '#CBD5E1',
    marginTop: 2,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: GovColors.successBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: GovRadius.pill,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '700',
    color: GovColors.success,
  },
  card: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: GovColors.border,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: GovColors.textSecondary,
    lineHeight: 19,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: GovColors.textPrimary,
    marginBottom: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.sm,
    paddingVertical: 12,
  },
  buttonText: {
    color: GovColors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  statusBox: {
    marginTop: 12,
    padding: 10,
    borderRadius: GovRadius.sm,
  },
  statusOk: {
    backgroundColor: GovColors.successBg,
  },
  statusErr: {
    backgroundColor: GovColors.dangerBg,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statusTextOk: {
    color: GovColors.success,
  },
  statusTextErr: {
    color: GovColors.danger,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: GovColors.navy50,
  },
  navText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: GovColors.textPrimary,
  },
});
