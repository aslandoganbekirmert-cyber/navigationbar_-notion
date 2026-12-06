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

export function ShipmentCard({ shipment: sh, onError, dense }: { shipment: Shipment; onError: (m: string) => void; dense?: boolean }) {
  const clock = useGame((s) => s.game.clock);
  const customs = useGame((s) => s.customs);
  const route = ROUTE_BY_ID[sh.routeId];
  const c = sh.customs;
  const act = (choice: 'ode' | 'bekle') => {
    const err = customs(sh.id, choice);
    if (err) onError(errorText[err]);
  };
  return (
    <Card style={dense ? { padding: space.s, gap: 4 } : undefined}>
      <View style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
        <View style={{ width: dense ? 28 : 40, height: dense ? 28 : 40, borderRadius: 20, backgroundColor: modeColor[route.mode], alignItems: 'center', justifyContent: 'center' }}>
          <ModeIcon mode={route.mode} size={dense ? 16 : 22} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[kit.title, dense && { fontSize: 13 }]} numberOfLines={1}>
            {PRODUCTS[sh.productId].name}
          </Text>
          <Text style={[kit.small, dense && { fontSize: 11 }]} numberOfLines={1}>
            {MODES[route.mode].name} · {sh.direction === 'ithalat' ? 'İthalat' : 'İhracat'} · {sh.volume}
          </Text>
        </View>
      </View>
      <Row dense={dense} label="Rota" value={`${CITIES[route.from].name} → ${CITIES[route.to].name}`} />
      <Row dense={dense} label="Varış" value={statusText(sh, clock)} />
      <Row dense={dense} label="Mal bedeli" value={tl(sh.cost)} />
      <Row dense={dense} label="Kâr" value={signedTl(sh.value - sh.cost)} color={colors.profit} />
      {c?.status === 'aktif' && (
        <View style={{ borderWidth: 1, borderColor: colors.warn, backgroundColor: colors.warnBg, borderRadius: 6, padding: dense ? space.s : space.m, gap: space.s }}>
          <Text style={{ color: colors.warn, fontWeight: '700', fontSize: dense ? 13 : 16 }}>{c.place}: gümrük incelemesi</Text>
          <Text style={{ color: colors.ink, fontSize: dense ? 12 : 15 }}>
            Yük incelemeye alındı. Bekleyebilir ya da müşavirle hemen çözebilirsin.
          </Text>
          <View style={{ flexDirection: dense ? 'column' : 'row', gap: space.s }}>
            <Button kind="secondary" label="Bekle" onPress={() => act('bekle')} style={dense ? undefined : { flex: 1 }} />
            <Button label={`Müşavir · ${tl(c.fee)}`} onPress={() => act('ode')} style={dense ? undefined : { flex: 1 }} />
          </View>
        </View>
      )}
    </Card>
  );
}
