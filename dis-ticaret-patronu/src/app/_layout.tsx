import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { useGame } from '@/store/game';
import { useGameLoop } from '@/store/useGameLoop';
import { OfflineReport } from '@/ui/OfflineReport';
import { FONT_FILES, colors } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useGameLoop();
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  const [hydrated, setHydrated] = useState(() => useGame.persist.hasHydrated());
  useEffect(() => {
    if (hydrated) return;
    return useGame.persist.onFinishHydration(() => setHydrated(true));
  }, [hydrated]);
  const ready = hydrated && (fontsLoaded || !!fontError);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <>
      <StatusBar style="light" hidden />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="baslangic" options={{ gestureEnabled: false }} />
        <Stack.Screen name="siparis/[id]" options={{ presentation: 'transparentModal', animation: 'fade' }} />
        <Stack.Screen name="pazarlik" options={{ presentation: 'transparentModal', animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="gizlilik" options={{ presentation: 'modal' }} />
        <Stack.Screen name="acilis" options={{ gestureEnabled: false }} />
        <Stack.Screen name="haberler" options={{ presentation: 'transparentModal', animation: 'fade' }} />
        <Stack.Screen name="muhur" options={{ presentation: 'transparentModal', animation: 'fade' }} />
      </Stack>
      <OfflineReport />
    </>
  );
}
