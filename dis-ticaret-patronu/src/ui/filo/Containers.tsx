import { ScrollView, StyleSheet, View } from 'react-native';

import { CONTAINER } from '@/game/data/fleet';
import { DAY, buyContainers, px } from '@/game/engine';
import { tl } from '@/game/format';
import type { GameState } from '@/game/types';
import { Button, Empty, ErrorLine, Row, Stat, T, useAction } from '@/ui/kit';
import { colors, radius, space } from '@/ui/theme';

const PACKS = [1, 5, 10];

export function Containers({ g }: { g: GameState }) {
  const { act, error } = useAction();
  const away = g.containers.away;
  const awayN = away.reduce((a, c) => a + c.n, 0);
  const price = px(g, CONTAINER.price);
  return (
    <View style={s.cols}>
      <View style={s.col}>
        <ScrollView contentContainerStyle={s.list}>
          <View style={s.stats}>
            <Stat label="DEPODA HAZIR" value={String(g.containers.owned)} color={colors.gold} sub="sefere çıkabilir" />
            <Stat label="YOLDA" value={String(awayN)} sub="boş dönüyor ya da seferde" />
          </View>
          <T v="kicker">DÖNÜŞ BEKLEYENLER</T>
          {away.length === 0 ? <Empty>Yolda konteynerin yok.</Empty> : null}
          {[...away]
            .sort((a, b) => a.backAt - b.backAt)
            .map((c, i) => (
              <Row key={i} dense label={`${c.n} konteyner`} value={`${Math.max(0, Math.ceil((c.backAt - g.clock) / DAY))} gün sonra döner`} />
            ))}
        </ScrollView>
      </View>
      <View style={s.col}>
        <ScrollView contentContainerStyle={s.list}>
          <T v="kicker">KONTEYNER AL · TANESİ {tl(price)}</T>
          <ErrorLine error={error} />
          <View style={s.buy}>
            {PACKS.map((n) => (
              <Button key={n} label={`${n} adet · ${tl(price * n)}`} hint={`${n} konteyner satın al`} onPress={() => act((st) => buyContainers(st, n))} style={{ flexGrow: 1 }} />
            ))}
          </View>
          <View style={s.info}>
            <T v="small">Kendi konteynerinle deniz navlunu %{Math.round(CONTAINER.cut * 100)} ucuzlar.</T>
            <T v="small">
              Konteyner malı teslim ettikten sonra boş geri döner. Varış ülkesinde şuben yoksa boş dönüş için navlunun %{Math.round(CONTAINER.emptyReturn * 100)}’u kadar ek ücret ödersin.
            </T>
            <T v="tiny">Sefer boyunca ve dönüş yolunda konteyner kullanılamaz.</T>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  cols: { flex: 1, flexDirection: 'row', gap: space.m },
  col: { flex: 1 },
  list: { gap: space.s, paddingBottom: space.l },
  stats: { flexDirection: 'row', gap: space.l },
  buy: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  info: { gap: 4, padding: space.s, borderRadius: radius.m, borderWidth: 1, borderColor: colors.edge },
});
