import * as SplashScreen from 'expo-splash-screen';
import { Tabs } from 'expo-router/js-tabs';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { useGame } from '@/store/game';
import { useGameLoop } from '@/store/useGameLoop';
import { Console } from '@/ui/Console';
import { OfflineReport } from '@/ui/OfflineReport';
import { colors } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useGameLoop();
  useEffect(() => {
    const done = () => SplashScreen.hideAsync();
    if (useGame.persist.hasHydrated()) done();
    else return useGame.persist.onFinishHydration(done);
  }, []);


  return (
    <>
      <StatusBar style="light" hidden />
      <Tabs tabBar={(props) => <Console {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
        <Tabs.Screen name="index" options={{ title: 'Harita' }} />
        <Tabs.Screen name="piyasa" options={{ title: 'Piyasa' }} />
        <Tabs.Screen name="depo" options={{ title: 'Depo' }} />
        <Tabs.Screen name="sirket" options={{ title: 'Şirket' }} />
      </Tabs>
      <OfflineReport />
    </>
  );
}
