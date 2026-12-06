import * as SplashScreen from 'expo-splash-screen';
import { Tabs } from 'expo-router/js-tabs';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { useGame } from '@/store/game';
import { useGameLoop } from '@/store/useGameLoop';
import { TabIcon } from '@/ui/icons';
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

  const tab = (title: string, icon: 'harita' | 'piyasa' | 'depo' | 'sirket') => ({
    title,
    tabBarIcon: ({ color }: { color: unknown }) => <TabIcon name={icon} color={String(color)} />,
  });

  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.ink,
          tabBarInactiveTintColor: colors.mute,
          tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.line },
          tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        }}>
        <Tabs.Screen name="index" options={tab('Harita', 'harita')} />
        <Tabs.Screen name="piyasa" options={tab('Piyasa', 'piyasa')} />
        <Tabs.Screen name="depo" options={tab('Depo', 'depo')} />
        <Tabs.Screen name="sirket" options={tab('Şirket', 'sirket')} />
      </Tabs>
      <OfflineReport />
    </>
  );
}
