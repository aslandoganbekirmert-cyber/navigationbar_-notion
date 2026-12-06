import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PRODUCTS } from '@/game/data/products';
import { ROUTE_BY_ID } from '@/game/data/routes';
import { CITIES } from '@/game/data/cities';
import { progress } from '@/game/engine';
import { useGame } from '@/store/game';
import { ModeIcon } from '@/ui/icons';
import { SectionTitle, styles as kit } from '@/ui/kit';
import { ShipmentCard, statusText } from '@/ui/ShipmentCard';
import { Toast } from '@/ui/Toast';
import { TopBar } from '@/ui/TopBar';
import { colors, modeColor, radius, space } from '@/ui/theme';
import { WorldMap } from '@/ui/WorldMap';

export default function MapScreen() {
  const shipments = useGame((s) => s.game.shipments);
  const clock = useGame((s) => s.game.clock);
  const selectedId = useGame((s) => s.selectedId);
  const select = useGame((s) => s.select);
  const [error, setError] = useState<string | null>(null);
  const selected = shipments.find((s) => s.id === selectedId) ?? shipments.find((s) => s.customs?.status === 'aktif');

  return (
    <SafeAreaView style={kit.screen} edges={['top']}>
      <TopBar title="Harita" />
      <ScrollView contentContainerStyle={{ paddingBottom: space.xl }}>
        <View>
          <WorldMap />
          <Toast />
        </View>
        <View style={kit.content}>
          {error && <Text style={{ color: colors.warn, fontSize: 15 }}>{error}</Text>}
          {selected && <ShipmentCard shipment={selected} onError={setError} />}
          <SectionTitle>Aktif seferler</SectionTitle>
          {shipments.length === 0 && <Text style={kit.small}>Yolda sefer yok. Piyasa sekmesinden sipariş ver.</Text>}
          {shipments.map((sh) => {
            const route = ROUTE_BY_ID[sh.routeId];
            const on = sh.id === selected?.id;
            return (
              <Pressable
                key={sh.id}
                accessibilityRole="button"
                onPress={() => select(sh.id)}
                style={{
                  flexDirection: 'row',
                  gap: space.m,
                  alignItems: 'center',
                  padding: space.m,
                  borderRadius: radius.s,
                  borderWidth: 1,
                  borderColor: on ? colors.line : 'transparent',
                  backgroundColor: on ? colors.card : 'transparent',
                }}>
                <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: modeColor[route.mode], alignItems: 'center', justifyContent: 'center' }}>
                  <ModeIcon mode={route.mode} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.s }}>
                    <Text style={kit.title} numberOfLines={1}>
                      {PRODUCTS[sh.productId].name}
                    </Text>
                    <Text style={[kit.small, kit.num, sh.customs?.status === 'aktif' && { color: colors.warn }]}>{statusText(sh, clock)}</Text>
                  </View>
                  <Text style={kit.small}>
                    {CITIES[route.from].name} → {CITIES[route.to].name}
                  </Text>
                  <View style={{ height: 5, backgroundColor: colors.line, borderRadius: 3, overflow: 'hidden' }}>
                    <View style={{ height: 5, width: `${progress(sh, clock) * 100}%`, backgroundColor: modeColor[route.mode] }} />
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
