import { useState } from 'react';
import { View } from 'react-native';

import { assetsValue } from '@/game/engine';
import { tl } from '@/game/format';
import { useGame } from '@/store/game';
import { Alacaklar, Doviz, Mevduat } from '@/ui/banka/Hesap';
import { Kredi } from '@/ui/banka/Kredi';
import { Bar, Card, Screen, Stat, Tabs, T } from '@/ui/kit';
import { TabBody } from '@/ui/ofis/layout';
import { colors, space } from '@/ui/theme';

type Tab = 'kredi' | 'mevduat' | 'doviz' | 'alacak';

function Summary() {
  const g = useGame((s) => s.game);
  const fx = g.fxHold.usd * g.fx.usd + g.fxHold.eur * g.fx.eur;
  const debt = g.bank.loans.reduce((a, l) => a + l.principal, 0);
  const recv = g.receivables.reduce((a, r) => a + r.amount, 0);
  const net = g.cash + g.bank.deposit + fx + recv + assetsValue(g) - debt;
  const score = g.bank.score;
  return (
    <Card style={{ width: 190, gap: space.s }}>
      <Stat label="NAKİT" value={tl(g.cash)} color={g.cash < 0 ? colors.warn : undefined} />
      <Stat label="MEVDUAT" value={tl(g.bank.deposit)} />
      <Stat label="DÖVİZ" value={tl(fx)} sub={`$${Math.round(g.fxHold.usd)} · €${Math.round(g.fxHold.eur)}`} />
      <Stat label="BORÇ" value={tl(debt)} color={debt ? colors.warn : undefined} />
      <Stat label="NET VARLIK" value={tl(net)} color={net >= 0 ? colors.profit : colors.warn} />
      <View style={{ gap: 3 }}>
        <T v="kicker">KREDİ NOTU {score} / 1900</T>
        <Bar value={score / 1900} color={score >= 1300 ? colors.profit : score >= 900 ? colors.gold : colors.warn} />
      </View>
    </Card>
  );
}

export default function BankaScreen() {
  const [tab, setTab] = useState<Tab>('kredi');
  const recv = useGame((s) => s.game.receivables.length);
  return (
    <Screen title="Banka">
      <View style={{ flex: 1, flexDirection: 'row', gap: space.s, paddingTop: space.xs }}>
        <Summary />
        <View style={{ flex: 1 }}>
          <TabBody
            tabs={
              <Tabs
                items={[
                  { value: 'kredi', label: 'Kredi' },
                  { value: 'mevduat', label: 'Mevduat' },
                  { value: 'doviz', label: 'Döviz' },
                  { value: 'alacak', label: 'Alacaklar', badge: recv || undefined },
                ]}
                value={tab}
                onChange={setTab}
              />
            }>
            {tab === 'kredi' && <Kredi />}
            {tab === 'mevduat' && <Mevduat />}
            {tab === 'doviz' && <Doviz />}
            {tab === 'alacak' && <Alacaklar />}
          </TabBody>
        </View>
      </View>
    </Screen>
  );
}
