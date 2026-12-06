import { Text, View } from 'react-native';

import { CITIES } from '@/game/data/cities';
import { MODES } from '@/game/data/modes';
import { PRODUCTS } from '@/game/data/products';
import { ROUTE_BY_ID } from '@/game/data/routes';
import { remainingHours } from '@/game/engine';
import { duration, signedTl, tl } from '@/game/format';
import type { Shipment } from '@/game/types';
import { errorText, useGame } from '@/store/game';

import { ModeIcon } from './icons';
import { Button, Card, Row, styles as kit } from './kit';
import { colors, modeColor, space } from './theme';

export function statusText(sh: Shipment, clock: number): string {
  const c = sh.customs;
  if (c?.status === 'aktif') return `${c.place} · inceleme`;
  if (c?.status === 'bekleniyor') return `${c.place} · bekleniyor`;
  return duration(remainingHours(sh, clock));
}

export function ShipmentCard({ shipment: sh, onError }: { shipment: Shipment; onError: (m: string) => void }) {
  const clock = useGame((s) => s.game.clock);
  const customs = useGame((s) => s.customs);
  const route = ROUTE_BY_ID[sh.routeId];
  const c = sh.customs;
  const act = (choice: 'ode' | 'bekle') => {
    const err = customs(sh.id, choice);
    if (err) onError(errorText[err]);
  };
  return (
    <Card>
      <View style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: modeColor[route.mode], alignItems: 'center', justifyContent: 'center' }}>
          <ModeIcon mode={route.mode} size={22} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={kit.title}>{PRODUCTS[sh.productId].name}</Text>
          <Text style={kit.small}>
            {MODES[route.mode].name} · {sh.direction === 'ithalat' ? 'İthalat' : 'İhracat'} · {sh.volume}
          </Text>
        </View>
      </View>
      <Row label="Rota" value={`${CITIES[route.from].name} → ${CITIES[route.to].name}`} />
      <Row label="Varış" value={statusText(sh, clock)} />
      <Row label="Mal bedeli" value={tl(sh.cost)} />
      <Row label="Beklenen kâr" value={signedTl(sh.value - sh.cost)} color={colors.profit} />
      {c?.status === 'aktif' && (
        <View style={{ borderWidth: 1, borderColor: colors.warn, backgroundColor: colors.warnBg, borderRadius: 12, padding: space.m, gap: space.s }}>
          <Text style={{ color: colors.warn, fontWeight: '700', fontSize: 16 }}>{c.place}: gümrük incelemesi</Text>
          <Text style={{ color: colors.ink, fontSize: 15 }}>
            Yük incelemeye alındı. Bekleyebilir ya da müşavirle hemen çözebilirsin.
          </Text>
          <View style={{ flexDirection: 'row', gap: space.s }}>
            <Button kind="secondary" label="Bekle" onPress={() => act('bekle')} style={{ flex: 1 }} />
            <Button label={`Müşavir · ${tl(c.fee)}`} onPress={() => act('ode')} style={{ flex: 1 }} />
          </View>
        </View>
      )}
    </Card>
  );
}
