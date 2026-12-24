import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GovColors } from '@/constants/govTheme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: GovColors.navy900,
        tabBarInactiveTintColor: GovColors.textMuted,
        tabBarStyle: {
          backgroundColor: GovColors.white,
          borderTopColor: GovColors.border,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        headerStyle: {
          backgroundColor: GovColors.navy900,
        },
        headerTintColor: GovColors.white,
        headerTitleStyle: {
          fontWeight: '700',
          color: GovColors.white,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Services',
          headerTitle: 'CivicOne · Gov Services',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="shield-checkmark" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="starred"
        options={{
          title: 'Documents',
          headerTitle: 'Citizen Document Vault',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="folder-open" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Status',
          headerTitle: 'Applications & Storage',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="clipboard" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Profile',
          headerTitle: 'Citizen Profile & Portal',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-circle" size={size} color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
