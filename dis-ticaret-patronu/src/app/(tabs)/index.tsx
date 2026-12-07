import { router } from 'expo-router';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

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
import { NextGoal } from '@/ui/Goal';
import { NewsTicker, TICKER_H } from '@/ui/NewsTicker';
import { ShipmentCard, statusText } from '@/ui/ShipmentCard';
import { colors, modeColor } from '@/ui/theme';
import { Toast } from '@/ui/Toast';
import { WorldMap } from '@/ui/WorldMap';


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

function BestOffers() {
  const g = useGame((s) => s.game);
  const ranked = g.offers
    .map((o) => ({ o, profit: quote(g, o, defaultOptions(o)).profit }))
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 3);
  return (
    <Monitor title="GÜNÜN FIRSATLARI" right={ranked.length ? `${g.offers.length} TEKLİF` : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ gap: 6 }}>
        {ranked.length === 0 && <T v="small">Yeni teklifler bekleniyor.</T>}
        {ranked.map(({ o, profit }) => {
          const route = ROUTE_BY_ID[o.routeId];
          return (
            <Pressable
              key={o.id}
              onPress={() => router.push({ pathname: '/siparis/[id]', params: { id: o.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${PRODUCTS[o.productId].name}, ${o.direction}, kâr ${tl(profit)}. İncele.`}
              style={({ pressed }) => ({ gap: 2, padding: 6, borderRadius: 5, borderWidth: 1, borderColor: colors.line, backgroundColor: pressed ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)' })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <ModeIcon mode={route.mode} size={14} color={modeColor[route.mode]} />
                <T v="title" style={{ flex: 1, fontSize: 13 }} lines={1}>
                  {PRODUCTS[o.productId].name}
                </T>
                <T v="kicker" color={o.direction === 'ithalat' ? colors.cyan : colors.gold}>
                  {o.direction === 'ithalat' ? 'İTHALAT' : 'İHRACAT'}
                </T>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <T v="tiny" lines={1} style={{ flex: 1 }}>
                  {CITIES[route.from].name} → {CITIES[route.to].name} · {MODES[route.mode].name}
                </T>
                <T v="num" color={profit >= 0 ? colors.profit : colors.warn}>
                  {signedTl(profit)}
                </T>
              </View>
            </Pressable>
          );
        })}
        <Button size="s" kind="ghost" label="Tüm teklifler ›" onPress={() => router.push('/piyasa')} />
      </ScrollView>
    </Monitor>
  );
}

export default function CommandRoom() {
  const shipments = useGame((s) => s.game.shipments);
  const decisions = useGame((s) => s.game.decisions);
  const selectedId = useGame((s) => s.selectedId);
  const selected = shipments.find((s) => s.id === selectedId) ?? shipments.find((s) => s.customs?.status === 'aktif');
  const { width } = useWindowDimensions();
  // Kenar sütunları ekrana göre: küçük telefonda dar, büyük ekranda geniş.
  const side = Math.round(Math.min(280, Math.max(176, width * 0.24)));

  return (
    <Screen title="Komuta Odası">
      <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
        <View style={{ width: side }}>
          <Shipments />
        </View>
        <View style={{ flex: 1, borderRadius: 6, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' }}>
          <WorldMap style={{ flex: 1 }} initialRegion="avrupa" topInset={TICKER_H} />
          <NewsTicker />
          <Toast />
        </View>
        <View style={{ width: side + 10, gap: 6 }}>
          {decisions.length > 0 || selected ? (
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 6 }}>
              {decisions.map((d) => (
                <DecisionCard key={d.id} d={d} />
              ))}
              {selected && <ShipmentCard shipment={selected} dense />}
            </ScrollView>
          ) : (
            <>
              <NextGoal />
              <BestOffers />
            </>
          )}
        </View>
      </View>
    </Screen>
  );
}
