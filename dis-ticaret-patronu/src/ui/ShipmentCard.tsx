import { Text, View } from 'react-native';

import { CITIES } from '@/game/data/cities';
import { MODES } from '@/game/data/modes';
import { PRODUCTS } from '@/game/data/products';
import { ROUTE_BY_ID } from '@/game/data/routes';
import { remainingHours, resolveCustoms, rushPrice, rushShipment } from '@/game/engine';
import { PayChoice } from '@/ui/muhur/Muhur';
import { duration, signedTl, tl } from '@/game/format';
import type { Shipment } from '@/game/types';
import { useGame } from '@/store/game';

import { ModeIcon } from './icons';
import { Button, Card, ErrorLine, Pill, Row, T, useAction } from './kit';
import { colors, font, modeColor, space } from './theme';

const PAY = { pesin: 'Peşin', akreditif: 'Akreditif', mal: 'Mal mukabili' } as const;

export function statusText(sh: Shipment, clock: number): string {
  const c = sh.customs;
  if (c?.status === 'aktif') return `${c.place} · inceleme`;
  if (c?.status === 'bekleniyor') return `${c.place} · bekleniyor`;
  return duration(remainingHours(sh, clock));
}

export function ShipmentCard({ shipment: sh, dense }: { shipment: Shipment; dense?: boolean }) {
  const clock = useGame((s) => s.game.clock);
  const { act, error } = useAction();
  const route = ROUTE_BY_ID[sh.routeId];
  const c = sh.customs;
  const game = useGame((s) => s.game);
  const rush = rushPrice(game, sh.id);
  const late = sh.deadline !== undefined && sh.arriveAt > sh.deadline;
  return (
    <Card style={dense ? { padding: space.s, gap: 4 } : undefined}>
      <View style={{ flexDirection: 'row', gap: space.s, alignItems: 'center' }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: modeColor[route.mode], alignItems: 'center', justifyContent: 'center' }}>
          <ModeIcon mode={route.mode} size={16} />
        </View>
        <View style={{ flex: 1 }}>
          <T v="title" lines={1}>
            {PRODUCTS[sh.productId].name}
          </T>
          <T v="tiny" lines={1}>
            {MODES[route.mode].name} · {sh.direction === 'ithalat' ? 'İthalat' : 'İhracat'} · {sh.volume}
          </T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 4, flexWrap: 'wrap' }}>
        {sh.deadline !== undefined && <Pill label={late ? 'Kontrat · gecikecek' : 'Kontrat'} color={late ? colors.warn : colors.gold} />}
        {sh.insured && <Pill label="Sigortalı" color={colors.cyan} />}
        {!sh.docsOk && <Pill label="Belgesiz" color={colors.warn} />}
        {sh.hedgeRate && <Pill label="Kur sabit" color={colors.profit} />}
      </View>
      <Row dense label="Rota" value={`${CITIES[route.from].name} → ${CITIES[route.to].name}`} />
      <Row dense label="Varış" value={statusText(sh, clock)} />
      <Row dense label="Ödeme" value={PAY[sh.payment]} />
      <Row dense label="Maliyet" value={tl(sh.cost)} />
      <Row dense label="Beklenen" value={signedTl(sh.value + (sh.bonus ?? 0) - sh.cost)} color={colors.profit} />
      {c?.status === 'aktif' && (
        <View style={{ borderWidth: 1, borderColor: colors.warn, backgroundColor: colors.warnBg, borderRadius: 6, padding: space.s, gap: space.s }}>
          <Text style={{ color: colors.warn, fontFamily: font.bold, fontSize: 13 }}>{c.place}: gümrük incelemesi</Text>
          <T v="small" color={colors.ink}>
            Yük incelemede. Karar vermezsen bir gün sonra kendiliğinden beklemeye alınır.
          </T>
          <View style={{ flexDirection: 'row', gap: space.s }}>
            <Button size="s" kind="secondary" label="Bekle" onPress={() => act((g) => resolveCustoms(g, sh.id, 'bekle'))} style={{ flex: 1 }} />
            <Button size="s" label={`Müşavir ${tl(c.fee)}`} onPress={() => act((g) => resolveCustoms(g, sh.id, 'ode'))} style={{ flex: 1 }} />
          </View>
        </View>
      )}
      {rush && clock < sh.arriveAt ? (
        <View style={{ gap: 4, paddingTop: 4, borderTopWidth: 1, borderTopColor: colors.line }}>
          <T v="kicker" color={colors.gold}>
            EKSPRES · HEMEN VARSIN
          </T>
          <PayChoice price={rush} onPay={(w) => act((g) => rushShipment(g, sh.id, w))} />
        </View>
      ) : null}
      <ErrorLine error={error} />
    </Card>
  );
}
