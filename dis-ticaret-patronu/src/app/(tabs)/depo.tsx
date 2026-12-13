import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useGame } from '@/store/game';
import { DepotList } from '@/ui/depo/DepotList';
import { negoBlocked } from '@/game/engine';
import { DepotManage } from '@/ui/depo/DepotManage';
import { DepotSoftware } from '@/ui/depo/DepotSoftware';
import { DepotStaff } from '@/ui/depo/DepotStaff';
import { OpsTabs, type OpsTab } from '@/ui/depo/OpsTabs';
import { StockList } from '@/ui/depo/StockList';
import { Empty, Screen } from '@/ui/kit';
import { colors, space } from '@/ui/theme';

export default function DepoScreen() {
  const g = useGame((s) => s.game);
  const [picked, setPicked] = useState<string>();
  const cities = Object.keys(g.depots);
  const city = picked && g.depots[picked] ? picked : cities[0];
  const [tab, setTab] = useState<OpsTab>('genel');
  const alert = city && negoBlocked(g.depots[city], g.clock) ? 'yazilim' : undefined;

  return (
    <Screen title="Depo">
      <View style={s.cols}>
        <View style={s.left}>
          <DepotList g={g} selected={city} onSelect={setPicked} />
        </View>
        <View style={s.mid}>{city ? <StockList key={city} g={g} city={city} /> : <Empty>İthalat yaptığında mallar buraya iner.</Empty>}</View>
        <View style={s.right}>
          {city ? (
            <>
              <OpsTabs value={tab} onChange={setTab} alert={alert} />
              <View style={{ flex: 1 }}>
                {tab === 'genel' ? <DepotManage key={city} g={g} city={city} /> : null}
                {tab === 'personel' ? <DepotStaff key={city} g={g} city={city} /> : null}
                {tab === 'yazilim' ? <DepotSoftware key={city} g={g} city={city} /> : null}
              </View>
            </>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  cols: { flex: 1, flexDirection: 'row', gap: space.s, paddingTop: space.xs },
  left: { width: 190 },
  mid: { flex: 1, borderLeftWidth: 1, borderRightWidth: 1, borderColor: colors.line, paddingHorizontal: space.s },
  right: { width: 260 },
});
