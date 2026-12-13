import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { DEPOT_SIZES } from '@/game/data/depots';
import { DAY, depotCapacity, depotUsed } from '@/game/engine';
import { tl } from '@/game/format';
import type { GameState } from '@/game/types';
import { Bar, Empty, Pill, T } from '@/ui/kit';
import { colors, radius, space } from '@/ui/theme';

import { KIND_LABEL, ardiyeDaily, cityName } from './calc';

export function DepotList({ g, selected, onSelect }: { g: GameState; selected?: string; onSelect: (city: string) => void }) {
  const entries = Object.entries(g.depots);
  return (
    <ScrollView contentContainerStyle={s.list}>
      <View style={s.help}>
        <T v="kicker" color={colors.gold}>
          DEPO NE İŞE YARAR?
        </T>
        <T v="tiny" color={colors.ink}>
          İthal ettiğin mal buraya iner. Hemen toptancıya satabilir, fiyat yükselince pazarlıkla satabilir ya da bekletebilirsin. Kendi deposu olmayanın malı limanda bekler ve günlük ardiye öder.
        </T>
      </View>
      {entries.length === 0 ? <Empty>Henüz depon yok. İthal ettiğin mal limana inince burada görünür.</Empty> : null}
      {entries.map(([city, d]) => {
        const cap = depotCapacity(g, city);
        const used = depotUsed(g, city);
        const on = city === selected;
        const fee = ardiyeDaily(g, city).total;
        const leaseDays = d.leaseUntil !== undefined ? Math.max(0, Math.ceil((d.leaseUntil - g.clock) / DAY)) : null;
        return (
          <Pressable
            key={city}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${cityName(city)}, ${KIND_LABEL[d.kind]}, ${d.items.length} parti`}
            onPress={() => onSelect(city)}
            style={[s.item, on && s.itemOn]}>
            <View style={s.head}>
              <T v="title" lines={1} style={{ flex: 1 }}>
                {cityName(city)}
              </T>
              <Pill label={KIND_LABEL[d.kind]} color={d.kind === 'ardiye' ? colors.warn : d.kind === 'kira' ? colors.cyan : colors.gold} />
            </View>
            {d.size ? (
              <T v="tiny" lines={1}>
                {DEPOT_SIZES[d.size].name}
              </T>
            ) : null}
            {cap > 0 ? (
              <>
                <Bar value={used / cap} color={used > cap ? colors.warn : colors.gold} />
                <T v="tiny">
                  {fmt(used)} / {cap} TEU dolu · {d.items.length} parti
                </T>
              </>
            ) : (
              <T v="tiny">
                {fmt(used)} TEU limanda · {d.items.length} parti
              </T>
            )}
            {fee > 0 ? (
              <T v="tiny" color={colors.warn}>
                Ardiye: {tl(fee)}/gün
              </T>
            ) : null}
            {leaseDays !== null ? <T v="tiny">Sözleşme: {leaseDays} gün kaldı</T> : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const fmt = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');

const s = StyleSheet.create({
  list: { gap: space.s, paddingBottom: space.l },
  item: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, borderRadius: radius.m, padding: space.s, gap: 3, minHeight: 44 },
  help: { gap: 3, padding: space.s, borderRadius: radius.m, borderWidth: 1, borderColor: colors.edge, backgroundColor: 'rgba(226,182,92,0.06)' },
  itemOn: { borderColor: colors.gold, backgroundColor: 'rgba(226,182,92,0.08)' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});
