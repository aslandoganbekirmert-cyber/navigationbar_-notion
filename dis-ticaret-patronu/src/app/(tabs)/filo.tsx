import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useGame } from '@/store/game';
import { Containers } from '@/ui/filo/Containers';
import { Vehicles } from '@/ui/filo/Vehicles';
import { Screen, Tabs } from '@/ui/kit';
import { space } from '@/ui/theme';

type Tab = 'arac' | 'konteyner';

export default function FiloScreen() {
  const g = useGame((s) => s.game);
  const [tab, setTab] = useState<Tab>('arac');
  return (
    <Screen title="Filo">
      <View style={s.body}>
        <Tabs<Tab>
          items={[
            { value: 'arac', label: 'Araçlar', badge: g.fleet.filter((v) => v.condition <= 15).length },
            { value: 'konteyner', label: 'Konteyner' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'arac' ? <Vehicles g={g} /> : <Containers g={g} />}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  body: { flex: 1, gap: space.s, paddingTop: space.xs },
});
