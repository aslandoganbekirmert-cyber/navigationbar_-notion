import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { CITIES } from '@/game/data/cities';
import { MODES } from '@/game/data/modes';
import { PRODUCTS } from '@/game/data/products';
import { ROUTE_BY_ID } from '@/game/data/routes';
import { defaultOptions, progress, quote } from '@/game/engine';
import { signedTl, tl } from '@/game/format';
import { useGame } from '@/store/game';
import { DecisionCard } from '@/ui/Decisions';
import { ModeIcon } from '@/ui/icons';
import { Bar, Button, Empty, Screen, T } from '@/ui/kit';
import { Monitor } from '@/ui/Monitor';
import { NewsTicker } from '@/ui/NewsTicker';
import { ShipmentCard, statusText } from '@/ui/ShipmentCard';
import { colors, modeColor, space } from '@/ui/theme';
import { Toast } from '@/ui/Toast';
import { WorldMap } from '@/ui/WorldMap';

const SIDE = 200;

function Shipments() {
  const shipments = useGame((s) => s.game.shipments);
  const clock = useGame((s) => s.game.clock);
  const selectedId = useGame((s) => s.selectedId);
  const select = useGame((s) => s.select);
  return (
    <Monitor title="AKTİF SEVKİYAT" light={colors.cyan} right={String(shipments.length)} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ gap: 2 }}>
        {shipments.length === 0 && <Empty>Yolda sefer yok. Piyasadan bir teklif seç.</Empty>}
        {shipments.map((sh) => {
          const route = ROUTE_BY_ID[sh.routeId];
          const c = modeColor[route.mode];
          const alert = sh.customs?.status === 'aktif';
          const on = sh.id === selectedId;
          return (
            <Pressable
              key={sh.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => select(on ? undefined : sh.id)}
              style={{ paddingVertical: 5, paddingHorizontal: 4, borderRadius: 4, backgroundColor: on ? 'rgba(255,255,255,0.06)' : 'transparent', gap: 3 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <ModeIcon mode={route.mode} size={14} color={c} />
                <T v="title" style={{ flex: 1, fontSize: 12 }} lines={1}>
                  {PRODUCTS[sh.productId].name}
                </T>
                <T v="tiny" color={alert ? colors.warn : c} lines={1}>
                  {statusText(sh, clock)}
                </T>
              </View>
              <T v="tiny" lines={1}>
                {CITIES[route.from].name} → {CITIES[route.to].name}
              </T>
              <Bar value={progress(sh, clock)} color={alert ? colors.warn : c} height={3} />
            </Pressable>
          );
        })}
      </ScrollView>
    </Monitor>
  );
}

function BestOffer() {
  const g = useGame((s) => s.game);
  let best: { id: string; profit: number } | undefined;
  for (const o of g.offers) {
    const p = quote(g, o, defaultOptions(o)).profit;
    if (!best || p > best.profit) best = { id: o.id, profit: p };
  }
  const o = best && g.offers.find((x) => x.id === best.id);
  if (!o || !best) {
    return (
      <Monitor title="GÜNÜN FIRSATI">
        <T v="small">Yeni teklifler bekleniyor.</T>
      </Monitor>
    );
  }
  const route = ROUTE_BY_ID[o.routeId];
  return (
    <Monitor title="GÜNÜN FIRSATI" right={o.direction === 'ithalat' ? 'İTHALAT' : 'İHRACAT'}>
      <View style={{ gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <ModeIcon mode={route.mode} size={16} color={modeColor[route.mode]} />
          <T v="title" style={{ flex: 1 }} lines={1}>
            {PRODUCTS[o.productId].name}
          </T>
        </View>
        <T v="tiny" lines={1}>
          {CITIES[route.from].name} → {CITIES[route.to].name} · {MODES[route.mode].name} · {o.volume}
        </T>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, gap: space.s }}>
          <View>
            <T v="bignum" color={best.profit >= 0 ? colors.profit : colors.warn} style={{ fontSize: 15 }}>
              {signedTl(best.profit)}
            </T>
            <T v="tiny">Mal {tl(o.cost)}</T>
          </View>
          <Button size="s" label="İNCELE" onPress={() => router.push({ pathname: '/siparis/[id]', params: { id: o.id } })} />
        </View>
      </View>
    </Monitor>
  );
}

function Log() {
  const log = useGame((s) => s.game.log);
  return (
    <Monitor title="KAYIT" light={colors.profit} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ gap: 5 }}>
        {log.slice(0, 12).map((e) => (
          <T key={e.id} v="small" color={colors.ink} style={{ fontSize: 11, lineHeight: 15 }}>
            {e.text}
          </T>
        ))}
      </ScrollView>
    </Monitor>
  );
}

export default function CommandRoom() {
  const shipments = useGame((s) => s.game.shipments);
  const decisions = useGame((s) => s.game.decisions);
  const selectedId = useGame((s) => s.selectedId);
  const selected = shipments.find((s) => s.id === selectedId) ?? shipments.find((s) => s.customs?.status === 'aktif');

  return (
    <Screen title="Komuta Odası">
      <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
        <View style={{ width: SIDE }}>
          <Shipments />
        </View>
        <View style={{ flex: 1, borderRadius: 6, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' }}>
          <WorldMap style={{ flex: 1 }} initialRegion="avrupa" topInset={22} />
          <NewsTicker />
          <Toast />
        </View>
        <View style={{ width: SIDE + 8, gap: 6 }}>
          {decisions.length > 0 || selected ? (
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 6 }}>
              {decisions.map((d) => (
                <DecisionCard key={d.id} d={d} />
              ))}
              {selected && <ShipmentCard shipment={selected} dense />}
            </ScrollView>
          ) : (
            <>
              <BestOffer />
              <Log />
            </>
          )}
        </View>
      </View>
    </Screen>
  );
}
