import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { PRODUCTS } from '@/game/data/products';
import { VOLUMES } from '@/game/data/modes';
import { negoBlocked, sellStock, stockValue, transitSell } from '@/game/engine';
import { signedTl, tl } from '@/game/format';
import type { GameState } from '@/game/types';
import { useGame } from '@/store/game';
import { Button, Empty, ErrorLine, Pill, Row, T, useAction } from '@/ui/kit';
import { colors, radius, space } from '@/ui/theme';

import { ageDays, ardiyeDaily, cityName } from './calc';

export function StockList({ g, city }: { g: GameState; city: string }) {
  const openNego = useGame((s) => s.openNego);
  const { act, error, setError } = useAction();
  const d = g.depots[city];
  if (!d) return <Empty>Soldan bir depo seç.</Empty>;
  const antrepo = d.upgrades.includes('antrepo');
  const soguk = d.upgrades.includes('soguk');
  const fees = ardiyeDaily(g, city).byItem;
  const blocked = negoBlocked(d, g.clock);

  const nego = (id: string) => {
    if (openNego({ kind: 'stock', city, id })) {
      setError(null);
      router.push('/pazarlik');
    } else setError('Şu an masaya oturacak alıcı yok.');
  };

  return (
    <ScrollView contentContainerStyle={s.list}>
      <T v="kicker">{cityName(city).toLocaleUpperCase('tr')} · STOK</T>
      <ErrorLine error={error} />
      {blocked ? (
        <T v="tiny" color={colors.warn}>
          Depo yazılımı çalışmıyor: düzelene kadar pazarlık yapılamaz. Yazılım sekmesinden düzeltebilirsin.
        </T>
      ) : null}
      {d.items.length === 0 ? <Empty>Bu depo boş. İthalat seferleri buraya iner.</Empty> : null}
      {d.items.map((it) => {
        const p = PRODUCTS[it.productId];
        const value = stockValue(g, city, it.id);
        const duty = it.dutyDue ?? 0;
        const wholesale = Math.round(value * 0.92) - duty;
        const transit = Math.round(value * 1.05);
        const age = ageDays(g, it.arrivedAt);
        const perish = p.shelfDays && !soguk ? p.shelfDays - age : null;
        const fee = fees[it.id];
        return (
          <View key={it.id} style={s.item}>
            <View style={s.head}>
              <T v="title" lines={1} style={{ flex: 1 }}>
                {p.name}
              </T>
              <Pill label={`${it.volume} · ${String(VOLUMES[it.volume]?.teu ?? 1).replace('.', ',')} TEU`} />
              <T v="tiny">{Math.floor(age)}. gün</T>
            </View>
            <Row dense label="Bugünkü değeri" value={tl(value)} />
            <Row dense label="Maliyetin" value={tl(it.cost)} />
            <Row dense label="Toptancıya satarsan kâr" value={signedTl(wholesale - it.cost)} color={wholesale >= it.cost ? colors.profit : colors.warn} />
            {duty > 0 ? <Row dense label="Ertelenen gümrük vergisi" value={tl(duty)} color={colors.gold} /> : null}
            {duty > 0 ? <T v="tiny">Antrepo sayesinde vergi henüz ödenmedi; içeride satınca satıştan düşülür, transit satışta hiç ödenmez.</T> : null}
            {perish !== null ? (
              <T v="tiny" color={perish <= 0 ? colors.warn : perish <= 3 ? colors.gold : colors.mute}>
                {perish <= 0 ? 'Bozuluyor: değeri her gün %4 düşüyor. Hemen sat ya da soğuk oda kur.' : `Soğuk oda yok: ${Math.ceil(perish)} gün sonra bozulmaya başlar.`}
              </T>
            ) : null}
            {fee ? (
              <T v="tiny" color={colors.warn}>
                Depoya sığmadı, limanda bekliyor: ardiye {tl(fee)}/gün ve her gün artıyor.
              </T>
            ) : null}
            <View style={s.actions}>
              <Button size="s" kind="secondary" label={`Toptancıya sat · ${tl(wholesale)}`} hint="Değerin %92'si, hemen nakit" onPress={() => act((st) => sellStock(st, city, it.id))} />
              <Button size="s" label="Pazarlık" disabled={blocked} hint={blocked ? 'Depo yazılımı çöktü' : 'Alıcıyla masaya otur, daha iyi fiyat dene'} onPress={() => nego(it.id)} />
              {antrepo ? <Button size="s" kind="secondary" label={`Transit sat · ${tl(transit)}`} hint="Türkiye'ye sokmadan yurt dışına sat: vergi yok, %5 fazla" onPress={() => act((st) => transitSell(st, city, it.id))} /> : null}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  list: { gap: space.s, paddingBottom: space.l },
  item: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, borderRadius: radius.m, padding: space.s, gap: 2 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginBottom: 2 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, marginTop: space.xs },
});
