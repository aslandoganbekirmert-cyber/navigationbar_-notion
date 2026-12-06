import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CITIES } from '@/game/data/cities';
import { PRODUCTS } from '@/game/data/products';
import { signedTl, tl } from '@/game/format';
import { useGame } from '@/store/game';
import { Button, Card, styles as kit } from '@/ui/kit';
import { colors, space } from '@/ui/theme';
import { TopBar } from '@/ui/TopBar';

export default function DepotScreen() {
  const depots = useGame((s) => s.game.depots);
  const sell = useGame((s) => s.sell);
  return (
    <SafeAreaView style={kit.screen} edges={['top', 'left', 'right']}>
      <TopBar title="Depo" />
      <ScrollView contentContainerStyle={kit.content}>
        {Object.entries(depots).map(([cityId, items]) => (
          <Card key={cityId}>
            <Text style={[kit.title, { fontSize: 17 }]}>{CITIES[cityId].name} deposu</Text>
            {items.length === 0 && <Text style={kit.small}>Depo boş. İthalat seferleri buraya iner.</Text>}
            {items.map((it) => (
              <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingTop: space.s, borderTopWidth: 1, borderTopColor: colors.line }}>
                <View style={{ flex: 1 }}>
                  <Text style={kit.title}>{PRODUCTS[it.productId].name}</Text>
                  <Text style={kit.small}>{it.volume}</Text>
                  <Text style={[kit.num, { fontSize: 15, fontWeight: '700', color: colors.ink }]}>
                    {tl(it.value)} <Text style={{ color: colors.profit }}>{signedTl(it.value - it.cost)}</Text>
                  </Text>
                </View>
                <Button kind="secondary" label="Toptan sat" onPress={() => sell(cityId, it.id)} />
              </View>
            ))}
          </Card>
        ))}
        <Text style={kit.small}>Pazarlık masası yakında: büyük partileri alıcıyla masaya oturup daha iyi fiyata satabileceksin.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
