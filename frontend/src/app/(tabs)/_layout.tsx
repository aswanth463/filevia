import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E7EB',
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          fontWeight: '700',
          color: '#111827',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Files',
          headerTitle: 'Filevia',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="folder-open" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="starred"
        options={{
          title: 'Starred',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="star" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Storage',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pie-chart" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
