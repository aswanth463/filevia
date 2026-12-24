import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { checkHealth, getApiBaseUrl, setApiBaseUrl } from '@/api/client';

export default function SettingsScreen() {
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
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Backend API Connection</Text>
        <Text style={styles.subtitle}>
          Point Filevia to your local Express backend. Use localhost on Web/iOS, or 10.0.2.2 on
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
          <Ionicons name="pulse-outline" size={18} color="#FFFFFF" />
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

      <View style={styles.card}>
        <Text style={styles.title}>About Filevia</Text>
        <Text style={styles.subtitle}>
          Built with Expo React Native, TypeScript, Expo Router, and an Express + TypeScript file
          storage API.
        </Text>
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 19,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    marginBottom: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 11,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  statusBox: {
    marginTop: 12,
    padding: 10,
    borderRadius: 8,
  },
  statusOk: {
    backgroundColor: '#DCFCE7',
  },
  statusErr: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statusTextOk: {
    color: '#166534',
  },
  statusTextErr: {
    color: '#991B1B',
  },
});
