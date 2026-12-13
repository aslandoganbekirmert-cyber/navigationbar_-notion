import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { useGame } from '@/store/game';
import { Console } from '@/ui/Console';
import { colors } from '@/ui/theme';

export default function TabsLayout() {
  const started = useGame((s) => s.game.profile.started);
  const entered = useGame((s) => s.entered);
  if (!entered) return <Redirect href="/acilis" />;
  if (!started) return <Redirect href="/baslangic" />;
  return (
    <Tabs tabBar={(props) => <Console {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Harita' }} />
      <Tabs.Screen name="piyasa" options={{ title: 'Piyasa' }} />
      <Tabs.Screen name="depo" options={{ title: 'Depo' }} />
      <Tabs.Screen name="filo" options={{ title: 'Filo' }} />
      <Tabs.Screen name="ofis" options={{ title: 'Ofis' }} />
      <Tabs.Screen name="banka" options={{ title: 'Banka' }} />
      <Tabs.Screen name="borsa" options={{ title: 'Borsa' }} />
      <Tabs.Screen name="patron" options={{ title: 'Patron' }} />
    </Tabs>
  );
}
