import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useGame } from '@/store/game';
import { DepotList } from '@/ui/depo/DepotList';
import { DepotManage } from '@/ui/depo/DepotManage';
import { StockList } from '@/ui/depo/StockList';
import { Empty, Screen } from '@/ui/kit';
import { colors, space } from '@/ui/theme';

export default function DepoScreen() {
  const g = useGame((s) => s.game);
  const [picked, setPicked] = useState<string>();
  const cities = Object.keys(g.depots);
  const city = picked && g.depots[picked] ? picked : cities[0];

  return (
    <Screen title="Depo">
      <View style={s.cols}>
        <View style={s.left}>
          <DepotList g={g} selected={city} onSelect={setPicked} />
        </View>
        <View style={s.mid}>{city ? <StockList key={city} g={g} city={city} /> : <Empty>İthalat yaptığında mallar buraya iner.</Empty>}</View>
        <View style={s.right}>{city ? <DepotManage key={city} g={g} city={city} /> : null}</View>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  cols: { flex: 1, flexDirection: 'row', gap: space.s, paddingTop: space.xs },
  left: { width: 190 },
  mid: { flex: 1, borderLeftWidth: 1, borderRightWidth: 1, borderColor: colors.line, paddingHorizontal: space.s },
  right: { width: 250 },
});
