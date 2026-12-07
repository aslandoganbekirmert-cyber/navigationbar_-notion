import { ScrollView, StyleSheet, View } from 'react-native';

import { DEPOT_ROLES, ROLE_IDS } from '@/game/data/depotOps';
import { countLossRisk, fireDepotStaff, hireDepotStaff, roleSalary, theftRisk } from '@/game/engine';
import { tl } from '@/game/format';
import type { GameState } from '@/game/types';
import { Button, Empty, ErrorLine, Pill, T, useAction } from '@/ui/kit';
import { colors, radius, space } from '@/ui/theme';

const pct2 = (p: number) => `%${String(Math.round(p * 1000) / 10).replace('.', ',')}`;

export function DepotStaff({ g, city }: { g: GameState; city: string }) {
  const { act, error } = useAction();
  const d = g.depots[city];
  if (!d) return null;
  if (d.kind === 'ardiye') {
    return (
      <Empty>
        Limandaki ardiyede personel tutamazsın. Bir depo kiralayınca ya da satın alınca şef, forklift operatörü, güvenlikçi ve muhasebeci işe alabilirsin.
      </Empty>
    );
  }
  return (
    <ScrollView contentContainerStyle={s.list}>
      <T v="small" color={colors.ink}>
        Depo personeli maaşını her ay sonu alır. Çıkarmak bir aylık maaş tazminat ister.
      </T>
      <ErrorLine error={error} />
      {ROLE_IDS.map((r) => {
        const def = DEPOT_ROLES[r];
        const n = d.staff?.[r] ?? 0;
        const salary = roleSalary(g, r);
        return (
          <View key={r} style={s.card}>
            <View style={s.head}>
              <T v="title" lines={1} style={{ flex: 1 }}>
                {def.name}
              </T>
              <Pill label={`${n}/${def.max}`} color={n > 0 ? colors.profit : colors.mute} />
            </View>
            <T v="tiny" color={colors.ink}>
              {def.desc}
            </T>
            <T v="tiny">Maaş {tl(salary)}/ay</T>
            <View style={s.actions}>
              <Button
                size="s"
                style={s.btn}
                label="İşe al"
                disabled={n >= def.max}
                hint={`${def.name} işe alınır, aylık ${tl(salary)}`}
                onPress={() => act((st) => hireDepotStaff(st, city, r))}
              />
              <Button
                size="s"
                kind="secondary"
                style={s.btn}
                label="Çıkar"
                disabled={n <= 0}
                hint={`Tazminat ${tl(salary)}`}
                onPress={() => act((st) => fireDepotStaff(st, city, r))}
              />
            </View>
          </View>
        );
      })}
      <View style={s.card}>
        <T v="kicker">ŞU ANKİ RİSKLER</T>
        <T v="tiny" color={colors.ink}>
          Hırsızlık: günde {pct2(theftRisk(d, g.clock))}
        </T>
        <T v="tiny" color={colors.ink}>
          Sayım farkı: ayda {pct2(countLossRisk(d, g.clock))}
          {countLossRisk(d, g.clock) > 0 ? ' (bir partinin değeri %5–10 düşer)' : ''}
        </T>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  list: { gap: space.s, paddingBottom: space.l },
  card: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, borderRadius: radius.m, padding: space.s, gap: 3 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  actions: { flexDirection: 'row', gap: space.xs, marginTop: 2 },
  btn: { flex: 1, minHeight: 44 },
});
