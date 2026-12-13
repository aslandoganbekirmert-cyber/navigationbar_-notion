import { StyleSheet, View } from 'react-native';

import { VENDOR_BY_ID } from '@/game/data/depotOps';
import { depotEconomy, depotHeadcount, softwareStatus } from '@/game/engine';
import { signedTl, tl } from '@/game/format';
import type { GameState } from '@/game/types';
import { Row, T } from '@/ui/kit';
import { colors, radius, space } from '@/ui/theme';

import { SW_STATUS } from './calc';

/** "Bu depo ayda ne kazandırıyor, ne harcıyor?" kutusu (yalnız kiralık ve kendi depo). */
export function DepotSummary({ g, city }: { g: GameState; city: string }) {
  const d = g.depots[city];
  if (!d || d.kind === 'ardiye') return null;
  const e = depotEconomy(g, city);
  const net = e.gain - e.cost;
  const st = softwareStatus(d, g.clock);
  const v = d.software ? VENDOR_BY_ID[d.software.vendor] : undefined;
  return (
    <View style={s.box}>
      <T v="kicker" color={colors.gold}>
        BU DEPO AYDA
      </T>
      <Row dense label="Kazandırıyor" value={`+${tl(e.gain)}`} color={colors.profit} />
      {e.gainRows.map((r) => (
        <T key={r.label} v="tiny">
          · {r.label}: {tl(r.amount)}
        </T>
      ))}
      <Row dense label="Masraf" value={`−${tl(e.cost)}`} color={colors.warn} />
      {e.costRows.map((r) => (
        <T key={r.label} v="tiny">
          · {r.label}: {tl(r.amount)}
        </T>
      ))}
      <Row dense label="Net" value={signedTl(net)} color={net >= 0 ? colors.profit : colors.warn} />
      <T v="tiny" color={colors.ink}>
        Personel: {depotHeadcount(d)} kişi · Yazılım: {v ? `${v.name} (${SW_STATUS[st].label})` : 'yok'}
      </T>
      <T v="tiny">Personel ve Yazılım sekmelerinden depoyu güçlendir: daha çok yer, daha az kayıp, daha değerli mal.</T>
    </View>
  );
}

const s = StyleSheet.create({
  box: { borderWidth: 1, borderColor: colors.edge, backgroundColor: 'rgba(226,182,92,0.06)', borderRadius: radius.m, padding: space.s, gap: 3 },
});
