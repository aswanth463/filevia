import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GovColors } from '@/constants/govTheme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          animation: 'slide_from_right',
          headerBackTitle: 'Back',
          headerStyle: { backgroundColor: GovColors.navy900 },
          headerTintColor: GovColors.white,
          headerTitleStyle: { fontWeight: '700' },
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="service/[id]" options={{ title: 'Service Details' }} />
        <Stack.Screen name="document/[slug]" options={{ title: 'Document Guide' }} />
        <Stack.Screen name="search" options={{ title: 'Search Documents' }} />
        <Stack.Screen name="naming-helper" options={{ title: 'Document Naming Helper' }} />
        <Stack.Screen name="compare" options={{ title: 'Compare Documents' }} />
        <Stack.Screen name="file/[id]" options={{ title: 'Document Details' }} />
      </Stack>
    </>
  );
}
