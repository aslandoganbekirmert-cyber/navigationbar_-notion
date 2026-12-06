import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CITIES } from '@/game/data/cities';
import { MODES } from '@/game/data/modes';
import { PRODUCTS } from '@/game/data/products';
import { ROUTE_BY_ID } from '@/game/data/routes';
import { progress } from '@/game/engine';
import { signedTl, tl } from '@/game/format';
import { errorText, useGame } from '@/store/game';
import { CommandHeader } from '@/ui/CommandHeader';
import { ModeIcon } from '@/ui/icons';
import { Button, styles as kit } from '@/ui/kit';
import { Monitor, mono } from '@/ui/Monitor';
import { ShipmentCard, statusText } from '@/ui/ShipmentCard';
import { colors, modeColor, space } from '@/ui/theme';
import { Toast } from '@/ui/Toast';
import { WorldMap } from '@/ui/WorldMap';

const SIDE = 196;

function Shipments() {
  const shipments = useGame((s) => s.game.shipments);
  const clock = useGame((s) => s.game.clock);
  const selectedId = useGame((s) => s.selectedId);
  const select = useGame((s) => s.select);
  return (
    <Monitor title="AKTİF SEVKİYAT" light={colors.cyan} right={String(shipments.length)} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ gap: 2 }}>
        {shipments.length === 0 && <Text style={kit.small}>Yolda sefer yok. Sevkiyat başlat.</Text>}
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
              style={{ paddingVertical: 5, paddingHorizontal: 4, borderRadius: 4, backgroundColor: on ? 'rgba(255,255,255,0.05)' : 'transparent', gap: 3 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <ModeIcon mode={route.mode} size={14} color={c} />
                <Text style={{ flex: 1, color: colors.ink, fontSize: 12, fontWeight: '700' }} numberOfLines={1}>
                  {PRODUCTS[sh.productId].name}
                </Text>
                <Text style={[mono, { fontSize: 10, color: alert ? colors.warn : c }]} numberOfLines={1}>
                  {statusText(sh, clock)}
                </Text>
              </View>
              <Text style={{ fontSize: 10, color: colors.mute }} numberOfLines={1}>
                {CITIES[route.from].name} → {CITIES[route.to].name}
              </Text>
              <View style={{ height: 3, backgroundColor: colors.line, borderRadius: 2, overflow: 'hidden' }}>
                <View style={{ height: 3, width: `${progress(sh, clock) * 100}%`, backgroundColor: alert ? colors.warn : c }} />
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </Monitor>
  );
}

function BestOffer() {
  const offers = useGame((s) => s.game.offers);
  const buy = useGame((s) => s.buy);
  const [msg, setMsg] = useState<string | null>(null);
  const best = offers.reduce<(typeof offers)[number] | undefined>((b, o) => (!b || o.value - o.cost > b.value - b.cost ? o : b), undefined);
  if (!best) {
    return (
      <Monitor title="GÜNÜN FIRSATI">
        <Text style={kit.small}>Yeni teklifler bekleniyor.</Text>
      </Monitor>
    );
  }
  const route = ROUTE_BY_ID[best.routeId];
  return (
    <Monitor title="GÜNÜN FIRSATI" right={best.direction === 'ithalat' ? 'İTHALAT' : 'İHRACAT'}>
      <View style={{ gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <ModeIcon mode={route.mode} size={16} color={modeColor[route.mode]} />
          <Text style={{ color: colors.ink, fontSize: 13, fontWeight: '800', flex: 1 }} numberOfLines={1}>
            {PRODUCTS[best.productId].name}
          </Text>
        </View>
        <Text style={{ fontSize: 10, color: colors.mute }} numberOfLines={1}>
          {CITIES[route.from].name} → {CITIES[route.to].name} · {MODES[route.mode].name} · {best.volume}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, gap: space.s }}>
          <View>
            <Text style={[mono, { color: colors.profit, fontSize: 15, fontWeight: '800' }]}>{signedTl(best.value - best.cost)}</Text>
            <Text style={[mono, { color: colors.mute, fontSize: 10 }]}>Maliyet {tl(best.cost)}</Text>
          </View>
          <Button
            label="ONAYLA"
            onPress={() => {
              const err = buy(best.id);
              setMsg(err ? errorText[err] : null);
            }}
            style={{ minHeight: 36, paddingHorizontal: space.m }}
          />
        </View>
        {msg && <Text style={{ color: colors.warn, fontSize: 11 }}>{msg}</Text>}
      </View>
    </Monitor>
  );
}

function Log() {
  const log = useGame((s) => s.game.log);
  return (
    <Monitor title="KAYIT" light={colors.profit} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ gap: 5 }}>
        {log.slice(-6).reverse().map((e) => (
          <Text key={e.id} style={{ color: colors.ink, fontSize: 11, lineHeight: 15 }}>
            {e.text}
          </Text>
        ))}
      </ScrollView>
    </Monitor>
  );
}

export default function CommandRoom() {
  const shipments = useGame((s) => s.game.shipments);
  const selectedId = useGame((s) => s.selectedId);
  const [error, setError] = useState<string | null>(null);
  const selected = shipments.find((s) => s.id === selectedId) ?? shipments.find((s) => s.customs?.status === 'aktif');

  return (
    <SafeAreaView style={kit.screen} edges={['top', 'left', 'right']}>
      <CommandHeader />
      <View style={{ flex: 1, flexDirection: 'row', gap: 6, paddingHorizontal: space.s, paddingBottom: 2 }}>
        <View style={{ width: SIDE }}>
          <Shipments />
        </View>
        <View style={{ flex: 1, borderRadius: 6, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' }}>
          <WorldMap style={{ flex: 1 }} initialRegion="avrupa" />
          <Toast />
        </View>
        <View style={{ width: SIDE + 8, gap: 6 }}>
          {selected ? (
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 6 }}>
              {error && <Text style={{ color: colors.warn, fontSize: 12 }}>{error}</Text>}
              <ShipmentCard shipment={selected} onError={setError} dense />
            </ScrollView>
          ) : (
            <>
              <BestOffer />
              <Log />
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
