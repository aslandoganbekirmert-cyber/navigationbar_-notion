import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CITIES } from '@/game/data/cities';
import { MODES } from '@/game/data/modes';
import { PRODUCTS } from '@/game/data/products';
import { ROUTE_BY_ID } from '@/game/data/routes';
import { duration, signedTl, tl } from '@/game/format';
import type { Direction } from '@/game/types';
import { errorText, useGame } from '@/store/game';
import { ModeIcon } from '@/ui/icons';
import { Button, Card, styles as kit } from '@/ui/kit';
import { colors, modeColor, radius, riskLabel, space } from '@/ui/theme';
import { TopBar } from '@/ui/TopBar';

export default function MarketScreen() {
  const offers = useGame((s) => s.game.offers);
  const clock = useGame((s) => s.game.clock);
  const buy = useGame((s) => s.buy);
  const cash = useGame((s) => s.game.cash);
  const [dir, setDir] = useState<Direction>('ithalat');
  const [msg, setMsg] = useState<string | null>(null);
  const list = offers.filter((o) => o.direction === dir);

  return (
    <SafeAreaView style={kit.screen} edges={['top', 'left', 'right']}>
      <TopBar title="Piyasa" />
      <ScrollView contentContainerStyle={kit.content}>
        <View style={{ flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.s, borderWidth: 1, borderColor: colors.line, padding: 4 }}>
          {(['ithalat', 'ihracat'] as const).map((d) => (
            <Pressable
              key={d}
              accessibilityRole="tab"
              accessibilityState={{ selected: dir === d }}
              onPress={() => setDir(d)}
              style={{ flex: 1, minHeight: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: dir === d ? colors.gold : 'transparent' }}>
              <Text style={{ fontSize: 15, fontWeight: '600', color: dir === d ? colors.bg : colors.ink }}>{d === 'ithalat' ? 'İthalat' : 'İhracat'}</Text>
            </Pressable>
          ))}
        </View>
        {msg && <Text style={{ color: colors.warn, fontSize: 15 }}>{msg}</Text>}
        {list.length === 0 && <Text style={kit.small}>Şu an bu yönde teklif yok. Yeni teklifler birkaç dakikada bir gelir.</Text>}
        {list.map((o) => {
          const route = ROUTE_BY_ID[o.routeId];
          const left = Math.max(0, Math.ceil((o.expiresAt - clock) / 60_000));
          return (
            <Card key={o.id}>
              <View style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: modeColor[route.mode], alignItems: 'center', justifyContent: 'center' }}>
                  <ModeIcon mode={route.mode} size={20} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={kit.title}>{PRODUCTS[o.productId].name}</Text>
                  <Text style={kit.small}>
                    {CITIES[route.from].name} → {CITIES[route.to].name}
                  </Text>
                </View>
                <Text style={[kit.small, { color: modeColor[route.mode], fontWeight: '700' }]}>{MODES[route.mode].name}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: space.m }}>
                <Stat label="Maliyet" value={tl(o.cost)} />
                <Stat label="Beklenen kâr" value={signedTl(o.value - o.cost)} color={colors.profit} />
                <Stat label="Süre" value={duration(route.displayHours)} />
              </View>
              <Text style={kit.small}>
                {o.volume} · {riskLabel[route.risk]} · {left} dk içinde geçerliliğini yitirir
              </Text>
              <Button
                label={cash < o.cost ? 'Nakit yetmiyor' : 'Sipariş ver'}
                disabled={cash < o.cost}
                onPress={() => {
                  const err = buy(o.id);
                  setMsg(err ? errorText[err] : null);
                  if (!err) router.navigate('/');
                }}
              />
            </Card>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={kit.small}>{label}</Text>
      <Text style={[{ fontSize: 15, fontWeight: '700', color: color ?? colors.ink }, kit.num]}>{value}</Text>
    </View>
  );
}
