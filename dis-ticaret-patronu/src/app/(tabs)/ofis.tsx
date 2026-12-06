import { useState } from 'react';

import { activeFair } from '@/game/engine';
import { useGame } from '@/store/game';
import { Screen, Tabs } from '@/ui/kit';
import { Departmanlar, Fuar, Personel } from '@/ui/ofis/Ekip';
import { Sehirler, Subeler } from '@/ui/ofis/Genisleme';
import { TabBody } from '@/ui/ofis/layout';
import { Merkez } from '@/ui/ofis/Merkez';

type Tab = 'merkez' | 'sehir' | 'sube' | 'dept' | 'personel' | 'fuar';

export default function OfisScreen() {
  const [tab, setTab] = useState<Tab>('merkez');
  const fairOpen = useGame((s) => !!activeFair(s.game));
  const items: { value: Tab; label: string; badge?: number }[] = [
    { value: 'merkez', label: 'Merkez' },
    { value: 'sehir', label: 'Şehirler' },
    { value: 'sube', label: 'Şubeler' },
    { value: 'dept', label: 'Departmanlar' },
    { value: 'personel', label: 'Personel' },
    { value: 'fuar', label: 'Fuar', badge: fairOpen ? 1 : undefined },
  ];
  return (
    <Screen title="Ofis">
      <TabBody tabs={<Tabs items={items} value={tab} onChange={setTab} />}>
        {tab === 'merkez' ? <Merkez /> : null}
        {tab === 'sehir' ? <Sehirler /> : null}
        {tab === 'sube' ? <Subeler /> : null}
        {tab === 'dept' ? <Departmanlar /> : null}
        {tab === 'personel' ? <Personel /> : null}
        {tab === 'fuar' ? <Fuar /> : null}
      </TabBody>
    </Screen>
  );
}
